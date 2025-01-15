import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/db/connection";
import { Design } from "@/db/schema/DesignSchema";
import { z } from "zod";
import fileUpload from "@/utils/fileUpload";

// Define the Zod schema for input validation
const designInputSchema = z.object({
    _id: z.string().optional(),
    quality: z.string(),
    designNo: z.string(),
    groundcolor: z.string(),
    bordercolor: z.string(),
    carpetshape: z.enum(['round', 'rectangle', 'square']),
    carpetsize: z.object({
        width: z.number(),
        height: z.number()
    }),
    woolenyarn: z.string(),
    cottonyarn: z.string(),
    carpetPic: z.string(),
    carpetZoomPic: z.string(),
    orgId: z.string()
});

// Create type from Zod schema
// type DesignInput = z.infer<typeof designInputSchema>;

// POST method to create a new design
export async function POST(req: NextRequest) {
    try {
        console.log("connecting to db");
        
        const formData = await req.formData();
        const orgId = formData.get("orgId") as string;
        const carpetPic = formData.get("carpetPic") as File;
        const carpetZoomPic = formData.get("carpetZoomPic") as File;
        const quality = formData.get("quality");
        const designNo = formData.get("designNo");
        const groundcolor = formData.get("groundcolor");
        const bordercolor = formData.get("bordercolor");
        const carpetshape = formData.get("carpetshape");
        const width = formData.get("width");
        const height = formData.get("height");
        const woolenyarn = formData.get("woolenyarn");
        const cottonyarn = formData.get("cottonyarn");
        
        if(!orgId){
            return NextResponse.json({
                msg:"Orgid not found"
            }, {status:200})
        }
        console.log("carpetPic", carpetPic.size)
        const renamedCarpetPic = carpetPic.name.split('.').pop();
        const carpetPicfilePath = `${orgId}/${designNo}/carpet_main.${renamedCarpetPic}`;
        try {
            const error = await fileUpload(carpetPic, carpetPicfilePath, orgId, carpetPic.size);
            if(error){
                return NextResponse.json({
                    msg:error
                },{status:300})
            }
        } catch (error) {
            return NextResponse.json({
                success: false,
                msg: "Failed to upload carpet pic",
                error: error instanceof Error ? error.message : "Unknown error",
            }, { status: 500 });
        }
        
        const renamedCarpetZoomPic = carpetZoomPic.name.split('.').pop();
        const carpetZoomPicfilePath = `${orgId}/${designNo}/carpet_zoomed.${renamedCarpetZoomPic}`;
        try {
            const error = await fileUpload(carpetZoomPic, carpetZoomPicfilePath, orgId, carpetZoomPic.size);
            if(error){
                return NextResponse.json({
                    msg:error
                },{status:300})
            }
        } catch (error){
            return NextResponse.json({
                success: false,
                msg: "Failed to upload carpet zoom pic",
                error: error instanceof Error ? error.message : "Unknown error",
            }, { status: 500 });
        }

        
        await connectDB();
        const newDesign = new Design({
            orgId,
            carpetPic: carpetPicfilePath,
            carpetZoomPic: carpetZoomPicfilePath,
            quality,
            designNo,
            groundcolor,
            bordercolor,
            carpetshape,
            carpetsize: {
                width: Number(width),
                height: Number(height)
            },
            woolenyarn,
            cottonyarn
        });
        await newDesign.save();
        return NextResponse.json({ 
            success: true, 
            msg: "Design created successfully",
        }, { status: 200 });

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ 
                success: false, 
                msg: "Invalid input",
                errors: error.errors 
            }, { status: 400 });
        }

        console.error("Error creating design:", error);
        return NextResponse.json({ 
            success: false,
            msg: "Failed to create design"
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
                msg: "Design ID is required",
            }, { status: 400 });
        }
        
        // Find the design by orgId
        //@ts-ignore
        const design = await Design.findOne({ _id: orgId }).exec()
        
        if (!design) {
            return NextResponse.json({
                success: false,
                msg: "Design not found",
            }, { status: 404 });
        }
        
        return NextResponse.json({
            success: true,
            msg: "Design found",
            data: design,
        }, { status: 200 });
    } catch (error) {
        console.error("Error retrieving design:", error);
        
        return NextResponse.json({
            success: false,
            msg: "Failed to retrieve design",
            error: error instanceof Error ? error.message : "Unknown error",
        }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    
}
