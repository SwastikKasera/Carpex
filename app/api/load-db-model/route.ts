// @ts-nocheck
import connectDB from "@/db/connection";
import { Agents } from "@/db/schema/AgentSchema";
import { Buyers } from "@/db/schema/BuyerSchema";
import { Design } from "@/db/schema/DesignSchema";
import { Email } from "@/db/schema/EmailSchema";
import { Gmail } from "@/db/schema/GmailSchema";
import { InvitationEmail } from "@/db/schema/InvitationEmail";
import { Invitation } from "@/db/schema/InvitationSchema";
import { Organization } from "@/db/schema/OrganizationSchema";
import { Team } from "@/db/schema/TeamSchema";
import { Workflow } from "@/db/schema/WorkflowSchema";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    const orgId = req.nextUrl.searchParams.get("orgId");

    try {
        await connectDB()
        const designs = await Design.find({ orgId }).limit(5);
        const organizations = await Organization.find({ _id:orgId }).limit(5);
        const emails = await Email.find({ orgId }).limit(5);
        const agents = await Agents.find({ orgId }).limit(5);
        const buyers = await Buyers.find({ orgId }).limit(5);
        const invitations = await Invitation.find({ orgId }).limit(5);
        const invitationEmails = await InvitationEmail.find({ orgId }).limit(5);
        const gmails = await Gmail.find({ orgId }).limit(5);
        const workflows = await Workflow.find({ orgId }).limit(5);
        const teams = await Team.find({ orgId }).limit(5);

        return NextResponse.json({
            msg: "All models loaded successfully"
        }, { status: 200 });
    } catch (error:any) {
        return NextResponse.json({
            msg: "Error while loading db model/schema",
            error:error.message
        }, { status: 500 });
    }
}