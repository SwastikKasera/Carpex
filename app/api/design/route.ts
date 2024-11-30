import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/db/connection";
import { Design } from "@/db/schema/DesignSchema";
import { z } from "zod";

// Define the Zod schema for input validation
const designInputSchema = z.object({
    quality: z.string(),
    design: z.string(),
    bordercolor: z.string(),
    groundcolor: z.string(),
    carpetshape: z.enum(['circluar', 'rectangle', 'square']),
    carpetsize: z.object({
        width: z.number(),
        height: z.number()
    }),
    woolenyarn: z.string(),
    rate: z.enum(['USD', 'EURO', 'POUND', 'INR']),
    carpetPic: z.string()
});

// Create type from Zod schema
type DesignInput = z.infer<typeof designInputSchema>;

// POST method to create a new design
export async function POST(req: NextRequest) {
    try {
        console.log("connecting to db");
        
        await connectDB();
        const body = await req.json();
        console.log("get data");
        
        // Validate the input
        const validatedData = designInputSchema.parse(body);
        console.log("Validated");
        
        const newDesign = new Design(validatedData);
        await newDesign.save();
        return NextResponse.json({ 
            success: true, 
            message: "Design created successfully", 
            data: newDesign 
        }, { status: 201 });

    } catch (error) {
        // Check if it's a Zod validation error
        if (error instanceof z.ZodError) {
            return NextResponse.json({ 
                success: false, 
                message: "Invalid input",
                errors: error.errors 
            }, { status: 400 });
        }

        console.error("Error creating design:", error);
        return NextResponse.json({ 
            success: false, 
            message: "Failed to create design" 
        }, { status: 500 });
    }
}

// GET method to retrieve all designs
export async function GET(req: NextRequest) {
    try {
        
        await connectDB();
        
        // Extract the ID from the query params
        const orgId = req.nextUrl.searchParams.get('orgId');
        
        if (!orgId) {
            return NextResponse.json({
                success: false,
                message: "Design ID is required",
            }, { status: 400 });
        }
        
        // Find the design by orgId
        //@ts-ignore
        const design = await Design.findOne({ _id: orgId }).exec()
        
        if (!design) {
            return NextResponse.json({
                success: false,
                message: "Design not found",
            }, { status: 404 });
        }
        
        return NextResponse.json({
            success: true,
            message: "Design found",
            data: design,
        }, { status: 200 });
    } catch (error) {
        console.error("Error retrieving design:", error);
        
        return NextResponse.json({
            success: false,
            message: "Failed to retrieve design",
            error: error instanceof Error ? error.message : "Unknown error",
        }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    
}
