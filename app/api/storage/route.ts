import connectDB from "@/db/connection";
import { Organization } from "@/db/schema/OrganizationSchema";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest){
    const orgId = req.nextUrl.searchParams.get("orgId")
    if(!orgId){
        return NextResponse.json({
            msg:"orgId is required"
        }, {status:300})
    }
    try {
        await connectDB()
        // @ts-ignore
        const orgData = await Organization.findById({_id:orgId}).select("usedStorage totalStorage planType orgName orgEmail")
        if(!orgData){
            return NextResponse.json({
                msg:"Organization not found"
            }, {status:200})
        }
        return NextResponse.json({
            msg:"orgData get success",
            orgData
        }, {status:200})
    } catch (error:any) {
        return NextResponse.json({
            msg:"Server error in storage",
            error:error.message
        }, {status:500})
    }
}