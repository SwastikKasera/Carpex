import connectDB from "@/db/connection";
import { Buyers } from "@/db/schema/BuyerSchema"
import { NextRequest, NextResponse } from "next/server";

export async function GET (req: NextRequest){
    const orgId = req.nextUrl.searchParams.get("orgId")
    const searchTerm = req.nextUrl.searchParams.get("searchTerm") || "";

    if(!orgId){
        return NextResponse.json({error: "orgId is required"}, {status: 400})
    }
    try {
        // @ts-ignore
        await connectDB()
        const query: any = { orgId, isDeleted:false };

        if (searchTerm) {
            query.$or = [
              { companyName: { $regex: searchTerm, $options: "i" } }, 
              { email: { $regex: searchTerm, $options: "i" } },
              { country: { $regex: searchTerm, $options: "i" } },
              { contactPerson: { $regex: searchTerm, $options: "i" } }
            ];
          }
        // @ts-ignore
        const buyers = await Buyers.find(query).populate("agentIds");
        if(buyers){
            return NextResponse.json({buyers: buyers}, {status: 200})
        }
    } catch (error:any) {
        return NextResponse.json({msg: "Server Error in finding buyers", error: error.message}, {status: 500})
    }
}