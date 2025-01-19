import { uploadFileToCloudinary } from "@/utils/uploadToCloudinary";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const formData = await req.formData()
    const file = formData.get("file") as File
    try {
        const url = await uploadFileToCloudinary(file, "uploadpai")
        return NextResponse.json({
            msg:"aaa",
            url
        })
    } catch (error) {
        return NextResponse.json({
            error
        })
    }
}