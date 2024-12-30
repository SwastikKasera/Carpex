import connectDB from "@/db/connection";
import { Email } from "@/db/schema/EmailSchema";
import { useSearchParams } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const searchParams = useSearchParams()
    const emailObjectId = searchParams.get("emailId")

    try {
        await connectDB()
        // @ts-ignore
        const email = await Email.findById({_id: emailObjectId})
        if(!email){
            return NextResponse.json({msg: "Email not found", success: false}, {status: 404})
        }
        email.pdfDownloaded = true
        await email.save()
        return NextResponse.json({msg: "Pdf Downloaded", success: true}, {status: 200})
    } catch (error) {
        return NextResponse.json({msg: "Error updating email", success: false}, {status: 500})
    }
}