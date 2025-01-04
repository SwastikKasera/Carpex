import connectDB from "@/db/connection";
import { InvitationEmail } from "@/db/schema/InvitationEmail";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {

    const invitationObjectId = request.nextUrl.searchParams.get("invitationId")
    const status = request.nextUrl.searchParams.get("status");

    try {
        await connectDB()
        // @ts-ignore
        const invitation = await InvitationEmail.findById(invitationObjectId)
        if (!invitation) {
            return NextResponse.json(
              { msg: "Invitation not found", success: false },
              { status: 404 }
            );
        }
        if(status){
          invitation.invitationStatus = "accepted"
          invitation.invitationSeen = true
        } else {
          invitation.invitationSeen = true
        }
        await invitation.save()
        return NextResponse.json({msg: "Invitation Updated", success: true}, {status: 200})
    } catch (error) {
        return NextResponse.json({msg: "Error updating Invitation", success: false}, {status: 500})
    }
}