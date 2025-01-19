import connectDB from "@/db/connection";
import { Email } from "@/db/schema/EmailSchema";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const emailObjectId = request.nextUrl.searchParams.get("emailId")
    const pdfLink = request.nextUrl.searchParams.get("link")
    if(!pdfLink){
        return NextResponse.json({
            msg:"Link not found"
        })
    }
    try {
        await connectDB()
        // @ts-ignore
        const email = await Email.findById({_id: emailObjectId})
        if(!email){
            return NextResponse.json({msg: "Email not found", success: false}, {status: 404})
        }
        email.pdfSeen = true
        await email.save()
        return NextResponse.redirect(pdfLink)
    } catch (error) {
        return NextResponse.json({msg: "Error updating email", success: false}, {status: 500})
    }
}