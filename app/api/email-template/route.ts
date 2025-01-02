import { NextRequest, NextResponse } from "next/server";
import { EmailTemplate } from "@/db/schema/EmailTemplate";
import connectDB from "@/db/connection";
import { z } from "zod";

const emailTemplateZod = z.object({
    _id: z.string().optional(),
    orgId: z.string(),
    name: z.string(),
    subject: z.string(),
    body: z.string(),
    type: z.enum(['mail_seen', 'mail_not_seen', 'attach_opened', 'attach_not_opened', 'conversational', 'promotional', 'other']),
});

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const emailTemplateId = searchParams.get("emailTemplateId");
    const orgId = searchParams.get("orgId");

    if (!emailTemplateId || !orgId) {
        return NextResponse.json({ msg: "Missing emailTemplateId or orgId" }, { status: 400 });
    }

    try {
        await connectDB();
        // @ts-ignore
        const emailTemplate = await EmailTemplate.findOne({ _id: emailTemplateId, orgId });
        if (!emailTemplate) {
            return NextResponse.json({ msg: "Email template not found" }, { status: 404 });
        }
        return NextResponse.json(emailTemplate, { status: 200 });
    } catch (error) {
        return NextResponse.json({ msg: "Failed to retrieve email template", error }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const body = await req.json();
    const parsedBody = emailTemplateZod.safeParse(body);
    if (!parsedBody.success) {
        return NextResponse.json({ msg: "Invalid request body" }, { status: 400 });
    }
    try {
        await connectDB();
        const emailTemplate = new EmailTemplate(parsedBody.data);
        await emailTemplate.save();
        return NextResponse.json({ msg: "Email template created successfully" }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ msg: "Failed to create email template", error }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const emailTemplateId = searchParams.get("emailTemplateId");
    const orgId = searchParams.get("orgId");

    if (!emailTemplateId || !orgId) {
        return NextResponse.json({ msg: "Missing emailTemplateId or orgId" }, { status: 400 });
    }

    const body = await req.json();
    const parsedBody = emailTemplateZod.safeParse(body);
    if (!parsedBody.success) {
        return NextResponse.json({ msg: "Invalid request body" }, { status: 400 });
    }

    try {
        await connectDB();
        const result = await EmailTemplate.updateOne(
            { _id: emailTemplateId, orgId },
            { $set: parsedBody.data }
        );
        if (result.matchedCount === 0) {
            return NextResponse.json({ msg: "Email template not found" }, { status: 404 });
        }
        return NextResponse.json({ msg: "Email template updated successfully" }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ msg: "Failed to update email template", error }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const emailTemplateId = searchParams.get("emailTemplateId");
    const orgId = searchParams.get("orgId");

    if (!emailTemplateId || !orgId) {
        return NextResponse.json({ msg: "Missing emailTemplateId or orgId" }, { status: 400 });
    }

    try {
        await connectDB();
        const result = await EmailTemplate.deleteOne({ _id: emailTemplateId, orgId });
        if (result.deletedCount === 0) {
            return NextResponse.json({ msg: "Email template not found" }, { status: 404 });
        }
        return NextResponse.json({ msg: "Email template deleted successfully" }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ msg: "Failed to delete email template", error }, { status: 500 });
    }
}