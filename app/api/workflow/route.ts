import { NextRequest, NextResponse } from "next/server";
import { Workflow } from "@/db/schema/WorkflowSchema";
import connectDB from "@/db/connection";
import { z } from "zod";
import { initializePulseCron } from "@/utils/pulsecron";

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
        type: z.enum(["mail_seen", "mail_not_seen","attach_opened","attach_not_opened","conversational","promotional","other"]),
        emailTemplateId: z.string(),
        timeStamp: z.string(),
    })),
    wantFollowUp: z.boolean(),
    _id: z.string().optional(),
});

export async function GET(request: NextRequest) {
    return NextResponse.json({ msg: "Hello, world!", success: true }, { status: 200 });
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
    const { scheduleDate, scheduleTime } = parsedBody.data;
    const jobTime = new Date(`${scheduleDate}T${scheduleTime}`);

    const pulsecron = await initializePulseCron();
    const job = await pulsecron.schedule("now", "start-workflow", { workflowData: saveData });

    // await pulsecron.schedule("now", "follow-up", { followUpData: parsedBody.data.followUp, workflowId: saveData._id, orgId: parsedBody.data.orgId });
    
    return NextResponse.json({ msg: "Workflow created successfully", success: true }, { status: 200 });
}
