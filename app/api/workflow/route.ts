import { NextRequest, NextResponse } from "next/server";
import { Workflow } from "@/db/schema/WorkflowSchema";
import connectDB from "@/db/connection";
import { z } from "zod";
import { initializePulseCron } from "@/utils/pulsecron";
import { add } from "date-fns";
import moment from "moment";
import axios from "axios";

const workflowZod = z.object({
    orgId: z.string(),
    name: z.string(),
    buyerData: z.array(z.object({
        buyerEmail: z.array(z.string()),
        buyerId: z.string(),
        agentId: z.array(z.string()),
        agentEmail: z.array(z.string())
    })).optional(),
    agentData: z.object({
        agentIds:z.array(z.string()),
        agentEmail: z.array(z.string())
    }).optional(),
    designData: z.array(z.object({
        designId: z.string(),
        designPrice: z.number(),
        designPriceCurrency: z.string(),
        designUnit: z.string(),
    })),
    pdfTemplateId: z.string(),
    addAgentInCc: z.boolean(),
    sendDirectToAgent: z.boolean(),
    directAgentEmailData: z.object({
        subject: z.string(),
        body: z.string(),
    }).optional(),
    scheduleDate: z.string(),
    scheduleTime: z.string(),
    emailTemplateId: z.string().nullable(),
    followUp: z.array(z.object({
        type: z.enum(["mail_seen", "mail_not_seen","attach_opened","attach_not_opened", "invitation"]),
        templateId: z.string(),
        timeStamp: z.string(),
    })),
    wantFollowUp: z.boolean(),
    _id: z.string().optional(),
});

export async function GET(req: NextRequest) {
    const orgId = req.nextUrl.searchParams.get("orgId")
    const workflowId = req.nextUrl.searchParams.get("workflowId")

    if(!orgId || !workflowId){
        return NextResponse.json({
            msg:"orgId and workflow needed"
        }, {status:400})
    }
    try {
        await connectDB()
        // @ts-ignore
        const workflow = await Workflow.findOne({ _id: workflowId, orgId }).populate([
            { path: "designData.designId" },
            { path: "buyerData.buyerId" },
            { path: "buyerData.agentId" },
        ]);

        if(!workflow){
            return NextResponse.json({
                msg:"No Workflow found"
            }, {status: 404})
        }
        return NextResponse.json({
            msg:"Workflow found",
            one_workflow: workflow
        }, {status: 200})
    } catch (error:any) {
        return NextResponse.json({
            msg:"Server Error in fetching single workflow data",
            error: error.message
        }, {status: 500})
    }
}

export async function POST(request: NextRequest) {
    const body = await request.json();
    await connectDB();
    const parsedBody = workflowZod.safeParse(body);
    if (!parsedBody.success) {
        return NextResponse.json({ msg: "Invalid request body", success: false, error: parsedBody.error }, { status: 400 });
    }
    console.log("parsedBody", parsedBody.data)
    // return NextResponse.json({
    //     msg: "vreaks"
    // })
    let pdfLink
    try {
        const resp = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/pdf`, {
            designData: parsedBody.data.designData,
            pdfTemplateId: parsedBody.data.pdfTemplateId,
            orgId: parsedBody.data.orgId,
        });
        if(resp.status === 200){
            pdfLink = resp.data.link
        }
    } catch (error:any) {
        console.log("========errr", error.message);
        
        return NextResponse.json({
            msg:"Error in creating design PDF",
            error: error.message
        }, {status: 500})
    }
    let saveData;
    try {
        saveData = new Workflow(parsedBody.data);
        await saveData.save();
    } catch (error:any) {
        console.log("============MONGO ERR", error.message)
    }

    // console.log("saveData", saveData)
    const pulsecron = await initializePulseCron();
    const dateTime = `${parsedBody.data.scheduleDate} ${parsedBody.data.scheduleTime}`
    await pulsecron.schedule("now", "start-workflow", { workflowData: saveData, timestamp: parsedBody.data.scheduleTime, pdfLink });

    console.log("localDateTime", dateTime)
    const format = "DD-MM-YYYY HH:mm";
    const utcDate = moment(dateTime, format).utcOffset("+05:30").utc().format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    console.log("route UTC date", utcDate);
    
    const addedTime = moment(dateTime, format).add(5, 'minutes').utcOffset("+05:30").utc().format("YYYY-MM-DDTHH:mm:ss.SSSZ");
    console.log("added time", addedTime) 
    
    
    if(parsedBody.data.wantFollowUp){
        const variables: { [key: string]: any } = {};
        parsedBody.data.followUp.forEach((item) => {
            variables[item.type] = item;
        });

        // Access variables
        const mailSeen = variables["mail_seen"];
        const mailNotSeen = variables["mail_not_seen"];
        const attachOpened = variables["attach_opened"];
        const attachNotOpened = variables["attach_not_opened"];

        console.log(mailSeen, mailNotSeen, attachOpened, attachNotOpened);
        
        if(mailNotSeen){
           await pulsecron.schedule(mailNotSeen.timeStamp, "start-mail-not-seen-followup", {workflowId:saveData._id.toString(), orgId:parsedBody.data.orgId, followUpData:mailNotSeen})
        }
        if(mailSeen){
           await pulsecron.schedule(mailSeen.timeStamp, "start-mail-seen-followup", {workflowId:saveData._id.toString(), orgId:parsedBody.data.orgId, followUpData:mailSeen})
        }
        if(attachOpened){
           await pulsecron.schedule(attachOpened.timeStamp, "start-pdf-not-seen-followup", {workflowId:saveData._id.toString(), orgId:parsedBody.data.orgId, followUpData:attachOpened})
        }
        if(attachNotOpened){
           await pulsecron.schedule(attachNotOpened.timeStamp, "start-pdf-seen-followup", {workflowId:saveData._id.toString(), orgId:parsedBody.data.orgId, followUpData:attachNotOpened})
        }
        await pulsecron.schedule(addedTime, "follow-up", { followUpData: parsedBody.data.followUp, workflowId: saveData._id.toString(), orgId: parsedBody.data.orgId });
    }
    
    return NextResponse.json({ msg: "Workflow created successfully", success: true }, { status: 200 });
}
