import { NextRequest, NextResponse } from "next/server";
import { Workflow } from "@/db/schema/WorkflowSchema";
import connectDB from "@/db/connection";
import { z } from "zod";
import { initializePulseCron } from "@/utils/pulsecron";
import { add } from "date-fns";

const workflowZod = z.object({
    orgId: z.string(),
    name: z.string(),
    buyerData: z.array(z.object({
        buyerEmail: z.array(z.string()),
        buyerId: z.string(),
        agentId: z.string(),
        agentEmail: z.array(z.string())
    })),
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
    emailTemplateId: z.string(),
    followUp: z.array(z.object({
        type: z.enum(["mail_seen", "mail_not_seen","attach_opened","attach_not_opened", "invitation"]),
        emailTemplateId: z.string(),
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
            // { path: "orgId" }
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
    const saveData = new Workflow(parsedBody.data);
    await saveData.save();
    // console.log("saveData", saveData)
    const pulsecron = await initializePulseCron();
    await pulsecron.schedule("now", "start-workflow", { workflowData: saveData });
    const dateTime = new Date(`${parsedBody.data.scheduleDate}T${parsedBody.data.scheduleTime}`)

    // Convert to Date object and add 5 minutes
    const adjustedDateTime = add(dateTime, { minutes: 5 });
    console.log("hhghghgh", adjustedDateTime)
    if(parsedBody.data.wantFollowUp){
        await pulsecron.schedule(adjustedDateTime, "follow-up", { followUpData: parsedBody.data.followUp, workflowId: saveData._id.toString(), orgId: parsedBody.data.orgId });
    }
    
    return NextResponse.json({ msg: "Workflow created successfully", success: true }, { status: 200 });
}
