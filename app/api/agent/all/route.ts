import connectDB from "@/db/connection";
import { Agents } from "@/db/schema/AgentSchema";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId");
  const searchTerm = req.nextUrl.searchParams.get("searchTerm") || "";

  if (!orgId) {
    return NextResponse.json({ error: "orgId is required" }, { status: 400 });
  }

  try {
    // @ts-ignore
    await connectDB();

    // Build query object based on filters
    const query: any = { orgId, isDeleted:false };

    // Add search term filter if provided
    if (searchTerm) {
      query.$or = [
        { name: { $regex: searchTerm, $options: "i" } }, 
        { email: { $regex: searchTerm, $options: "i" } },
        { phone: { $regex: searchTerm, $options: "i" } },
        { district: { $regex: searchTerm, $options: "i" } },
        { state: { $regex: searchTerm, $options: "i" } },
      ];
    }

    // Fetch agents based on the built query
    await connectDB()
    //@ts-ignore
    const agents = await Agents.find(query).populate("buyerIds");

    if (agents.length > 0) {
      return NextResponse.json({ agents }, { status: 200 });
    } else {
      return NextResponse.json({ msg: "No agents found" }, { status: 404 });
    }
  } catch (error: any) {
    return NextResponse.json({ msg: "Server Error in finding Agents", error: error.message }, { status: 500 });
  }
}
