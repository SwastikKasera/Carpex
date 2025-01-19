import connectDB from "@/db/connection";
import { Invitation } from "@/db/schema/InvitationSchema";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest){
    const orgId = req.nextUrl.searchParams.get("orgId")
    if(!orgId){
        return NextResponse.json({
            status: 400,
            message: "orgId is required"
        })
    }
    try {
        await connectDB()
        // @ts-ignore
        const invitations = await Invitation.find({orgId, isDeleted:false})
        if(invitations){
            return NextResponse.json({
                msg: "Invitations fetched successfully",
                invitations
            }, {status: 200})
        } else {
            return NextResponse.json({
                msg: "No invitations found",
                invitations: []
            }, {status: 200})
        }
    } catch (error) {
        return NextResponse.json({
            msg: "Server Error while finding invitations",
        }, {status: 500})
    }

}