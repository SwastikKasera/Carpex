import connectDB from "@/db/connection";
import { GenCarpetDesigns } from "@/db/schema/GenCarpetDesign";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    const orgId = req.nextUrl.searchParams.get("orgId");
    if (!orgId) {
        return NextResponse.json({msg: "org id not found in design"},{ status: 400 });
    }
    await connectDB()
    // @ts-ignore
    const images = await GenCarpetDesigns.find({ orgId }, {url:1, createdAt:1}).sort({ createdAt: -1 })
    
    try {
        if (!images || images.length === 0) {
            return NextResponse.json(
                {
                    msg: "No designs found",
                },
                { status: 200 }
            );
        }

        return NextResponse.json(
            {
                msg: "AI Designs Found",
                images,
            },
            { status: 200 }
        );
    } catch (error: any) {
        return NextResponse.json(
            {
                msg: "Server error in finding designs",
                error: error.message,
            },
            { status: 500 }
        );
    }
}