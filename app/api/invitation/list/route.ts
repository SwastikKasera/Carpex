import connectDB from "@/db/connection";
import { InvitationEmail } from "@/db/schema/InvitationEmail";
import { NextRequest, NextResponse } from "next/server";

export async function GET (req: NextRequest){
    const orgId = req.nextUrl.searchParams.get("orgId")
    const invitationId = req.nextUrl.searchParams.get("invitationId")

    if(!orgId || !invitationId){
        return NextResponse.json({
            msg:"Either orgId or invitationId is missing",
        })
    }
    await connectDB()
    try {
        // @ts-ignore
        const invitaionList = await InvitationEmail.find({orgId, invitationId})
        if(!invitaionList){
            return NextResponse.json({
                msg:"No Invitation List found"
            }, {status:400})
        }
        return NextResponse.json({
            msg:"Invitation List Found",
            list: invitaionList
        }, {status: 200})
    } catch (error) {
        return NextResponse.json({
            msg:"Server error while fetching Invitation list",
        }, {status: 500})
    }
}