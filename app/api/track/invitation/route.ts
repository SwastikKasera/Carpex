import connectDB from "@/db/connection";
import { Invitation } from "@/db/schema/InvitationSchema";
import { useSearchParams } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const searchParams = useSearchParams()
    const invitationObjectId = searchParams.get("invitationId")
    const buyerObjectId = searchParams.get("buyerId")
    const status = searchParams.get("status");

    try {
        await connectDB()
        // @ts-ignore
        const invitation = await Email.findById(invitationObjectId)
        if (!invitation) {
            return NextResponse.json(
              { msg: "Invitation not found", success: false },
              { status: 404 }
            );
          }
          const buyer = invitation.invitationList.find(
            (item:any) => item.buyerId.toString() === buyerObjectId
          );
          if (!buyer) {
            return NextResponse.json(
              { msg: "Buyer not found in invitation list", success: false },
              { status: 404 }
            );
          }
          buyer.invitationSeen = true;
          if (status === "accept" || status === "reject") {
            buyer.invitationStatus = status;
          }
        await invitation.save()
        return NextResponse.json({msg: "Invitation Updated", success: true}, {status: 200})
    } catch (error) {
        return NextResponse.json({msg: "Error updating Invitation", success: false}, {status: 500})
    }
}