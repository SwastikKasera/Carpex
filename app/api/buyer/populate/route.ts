import connectDB from "@/db/connection";
import { Buyers } from "@/db/schema/BuyerSchema";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest){
    const orgId = req.nextUrl.searchParams.get("orgId")
    if(!orgId){
        return NextResponse.json({
            msg:"org id not found in buyer-p"
        }, {status: 400})
    }
    await connectDB()
    try {
        // @ts-ignore
        const buyers = await Buyers.find({orgId}).populate("agentIds")
        if(!buyers){
            return NextResponse.json({
                msg:"populated buyer not found",
            }, {status: 400})
        }
        return NextResponse.json({
            msg:"populated buyer found",
            buyers
        }, {status: 200})
    } catch (error) {
        return NextResponse.json({
            msg:"server error in populated buyer"
        }, {status: 500})
    }
}