import { NextRequest, NextResponse } from "next/server";
import { Buyers } from "@/db/schema/BuyerSchema";
import connectDB from "@/db/connection";
import { z } from "zod";

// Define the Buyer schema using zod
const BuyerSchema = z.object({
    _id: z.string().optional(),
    companyName: z.string(),
    email: z.array(z.string().email()),
    country: z.string(),
    phone: z.string().optional(),
    contactPerson: z.string().optional(),
    address: z.string().optional(),
    agentIds: z.array(z.string()) || [],
    orgId: z.string()
});

interface Buyer extends z.infer<typeof BuyerSchema> {}

export async function GET(req: NextRequest) {
    try {
        await connectDB();
        const body = await req.json();
        const { buyerId, orgId } = body as any;
        if(!buyerId || !orgId){
            return NextResponse.json({error: "Buyer ID and Organization ID are required"}, {status: 400});
        }
        //@ts-ignore
        const buyers = await Buyers.find({_id: buyerId, orgId: orgId});
        return NextResponse.json(buyers, { status: 200 });
    } catch (error: any) {
        return NextResponse.json(
            {
                error: "Internal Server Error",
                message: error.message || "An unexpected error occurred",
            },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const parsedBody = BuyerSchema.parse(body);
        
        await connectDB();
        
        const buyer = new Buyers(parsedBody);
        await buyer.save();
        console.log("buyer saved",buyer);

        return NextResponse.json({ message: "Buyer created successfully" }, { status: 200 });
    } catch (error: any) {
        if (error.name === "ZodError") {
            return NextResponse.json(
                { error: "Validation Error", details: error.errors },
                { status: 400 }
            );
        }

        if (error.name === "MongoServerError") {
            return NextResponse.json(
                {
                    error: "Database Error",
                    message: error.message,
                    code: error.code,
                },
                { status: 500 }
            );
        }

        return NextResponse.json(
            {
                error: "Internal Server Error",
                message: error.message || "An unexpected error occurred",
            },
            { status: 500 }
        );
    }
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const parsedBody = BuyerSchema.safeParse(body);

        if (!parsedBody.success) {
            return NextResponse.json({ error: "Validation Error", details: parsedBody.error.errors }, { status: 400 });
        }

        const { _id, ...updateData } = parsedBody.data;
        await connectDB();
        //@ts-ignore
        const updatedBuyer = await Buyers.findByIdAndUpdate(_id, updateData, { new: true });

        if (!updatedBuyer) {
            return NextResponse.json({ error: "Buyer not found" }, { status: 404 });
        }

        return NextResponse.json(updatedBuyer, { status: 200 });
    } catch (error: any) {
        return NextResponse.json(
            {
                error: "Internal Server Error",
                message: error.message || "An unexpected error occurred",
            },
            { status: 500 }
        );
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const body = await req.json();
        const { buyerId, orgId } = body as any;
        await connectDB();
        //@ts-ignore
        const deletedBuyer = await Buyers.findByIdAndDelete({_id: buyerId, orgId: orgId});

        if (!deletedBuyer) {
            return NextResponse.json({ error: "Buyer not found" }, { status: 404 });
        }

        return NextResponse.json({ message: "Buyer deleted successfully" }, { status: 200 });
    } catch (error: any) {
        return NextResponse.json(
            {
                error: "Internal Server Error",
                message: error.message || "An unexpected error occurred",
            },
            { status: 500 }
        );
    }
}