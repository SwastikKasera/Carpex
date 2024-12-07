import { NextRequest,NextResponse } from "next/server";
import connectDB from "@/db/connection";
import { z } from "zod";
import { Agents } from "@/db/schema/AgentSchema";
import { Buyers } from "@/db/schema/BuyerSchema";

const agentUpdateSchema = z.object({
    _id: z.string(),
    orgId: z.string(),
    name: z.string(),
    email: z.string().email(),
    address: z.string().optional(),
    buyerIds: z.array(z.string()),
    phone: z.string(),
    state: z.string().optional(),
    district: z.string().optional(),
});

export async function POST(req: NextRequest) {
    await connectDB();
    const body: any = await req.json();
    const agentId = body.agentId
    const orgId = body.orgId
    console.log("body",body);
    const agents = await Agents.find({_id:agentId ,orgId}).populate({path:"buyerIds"});
    return NextResponse.json({ message: "Test successful", agents }, { status: 200 });
}

export async function PUT(req: NextRequest) {
    await connectDB();
    const body: any = await req.json();
    const buyerId = body.buyerId
    const orgId = body.orgId
    const buyer = await Buyers.find({_id:buyerId ,orgId}).populate({path:"agentIds"});
    return NextResponse.json({ message: "Test successful", buyer }, { status: 200 });
}

export async function DELETE(req: NextRequest) {
    await connectDB();
    const body: any = await req.json();
    const buyerIds = body.buyerIds
    const orgId = body.orgId
    const buyers = await Buyers.find({_id:{$in:buyerIds} ,orgId}).populate({path:"agentIds"});
    return NextResponse.json({ message: "Test successful", buyers }, { status: 200 });
}
