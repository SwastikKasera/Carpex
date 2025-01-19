import { Agents } from "@/db/schema/AgentSchema";
import { Buyers } from "@/db/schema/BuyerSchema";
import connectDB from "@/db/connection";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const agentInputSchema = z.object({
    name: z.string(),
    email: z.string().email(),
    address: z.string().optional(),
    buyerIds: z.array(z.string()),
    phone: z.string(),
    state: z.string().optional(),
    district: z.string().optional(),
    orgId:z.string()
});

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

type AgentInput = z.infer<typeof agentInputSchema>;

export async function POST(req: NextRequest) {
    const body = await req.json();
    const parsedBody = agentInputSchema.safeParse(body);
    if (!parsedBody.success) {
        return NextResponse.json({ error: parsedBody.error.errors }, { status: 400 });
    }

    try {
        await connectDB();
        const agent = new Agents(parsedBody.data);
        await agent.save();
        // @ts-ignore
        const buyers = await Buyers.find({_id: {$in: parsedBody.data.buyerIds}, orgId: parsedBody.data.orgId});
        buyers.forEach((buyer: any) => {
            buyer.agentIds.push(agent._id);
            buyer.save();
        });
        console.log("buyers",buyers);
        
        return NextResponse.json({ msg: "Agent created successfully" }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ msg: "Server Error in Agents" }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    try {
        await connectDB();

        const orgId = req.nextUrl.searchParams.get('orgId');
        const agentId = req.nextUrl.searchParams.get('agentId');
        if (!orgId || !agentId) {
            return NextResponse.json({
                success: false,
                msg: "OrgId & Agent ID is required",
            }, { status: 400 });
        }
        //@ts-ignore
        const agent = await Agents.findOne({ orgId, _id: agentId, isDeleted:false }).exec();

        if (!agent) {
            return NextResponse.json({
                success: false,
                msg: "Agent not found",
            }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            msg: "Agent found",
            agent,
        }, { status: 200 });

    } catch (error) {
        return NextResponse.json({
            success: false,
            msg: "Failed to retrieve agent",
            error: error instanceof Error ? error.message : "Unknown error",
        }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    const body = await req.json();
    const parsedBody = agentUpdateSchema.safeParse(body);

    if (!parsedBody.success) {
        return NextResponse.json({ error: parsedBody.error.errors }, { status: 400 });
    }

    console.log(parsedBody.data._id, parsedBody.data.orgId);
    try {
        await connectDB();
        //@ts-ignore
        const result = await Agents.findOneAndUpdate({_id: parsedBody.data._id, orgId: parsedBody.data.orgId}, parsedBody.data, {new: true});

        if (result.modifiedCount === 0) {
            return NextResponse.json({ msg: "No changes made or agent not found" }, { status: 404 });
        }

        return NextResponse.json({ msg: "Agent updated successfully", result }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    const body = await req.json();
    const { orgId, agentId } = body as any;

    if (!agentId || !orgId) {
        return NextResponse.json({ error: "orgId & Agent ID is required" }, { status: 400 });
    }

    try {
        await connectDB();
        //@ts-ignore
        const result = await Agents.findById({_id: agentId, orgId});
        if (!result) {
            return NextResponse.json({ msg: "Agent not found" }, { status: 404 });
        }
        result.isDeleted = true
        await result.save()
        return NextResponse.json({ msg: "Agent deleted successfully" }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
    }
}
