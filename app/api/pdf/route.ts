import { DocumentProps, renderToStream, renderToBuffer } from "@react-pdf/renderer";
import fs from "fs";
import path from "path";
import { promisify } from "util";
import { NextRequest, NextResponse } from "next/server";
import React from "react";
import { Design } from "@/db/schema/DesignSchema";
import { z } from "zod";
import connectDB from "@/db/connection";
import mongoose from "mongoose";
import { bufferFileUpload } from "@/utils/fileUpload";
import { uploadBufferToCloudinary } from "@/utils/uploadToCloudinary";
import { Organization } from "@/db/schema/OrganizationSchema";

// Asynchronous file system write
const writeFile = promisify(fs.writeFile);

interface TemplateProps extends DocumentProps {
  templateData: {
    quality: string;
    designNo: string;
    groundcolor: string;
    bordercolor: string;
    carpetshape: "round" | "rectangle" | "square";
    carpetsize: {
      width: number;
      height: number;
    };
    woolenyarn: string;
    designCurrency: string;
  }[];
}

// Define your templates dynamically with a type that allows number indexing
const templates: Record<number, () => Promise<any>> = {
  1: () => import("@/templates/template1"), // Dynamic import
  2: () => import("@/templates/template2"),
  3: () => import("@/templates/template3"),
};

interface RequestBody {
    pdfTemplateId: number;
    designData: any;
    designUnit: string;
    orgId: string;
  }

  const designDataZod = z.array(z.object({
    quality: z.string(),
    designNo: z.string(),
    groundcolor: z.string(),
    bordercolor: z.string(),
    carpetshape: z.enum(["rectangle", "square", "round"]),
    carpetsize: z.object({
      width: z.number(),
      height: z.number(),
    }),
    woolenyarn: z.string(),
    cottonyarn: z.string(),
    carpetPic: z.string(),
    carpetZoomPic: z.string(),
    designPrice: z.number(),
    designCurrency: z.string(),
    designUnit: z.string(),
  }));

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as RequestBody;
    const { pdfTemplateId, designData, orgId } = body;
    // @ts-ignore
    const orgData = await Organization.findById(orgId)
    const {orgEmail, orgName} = orgData
    // console.log("body", { pdfTemplateId, designData, orgId });
    // Validate pdfTemplateId
    if (!pdfTemplateId || !templates[pdfTemplateId]) {
      return NextResponse.json(
        { error: "Invalid template ID" },
        { status: 400 }
      );
    }
    // console.log("designData", designData);
    const onlyDesignIdArray = designData.map((d:any) => new mongoose.Types.ObjectId(d.designId)); // Convert to ObjectId
    // console.log("onlyDesignIdArray", onlyDesignIdArray)
    
    await connectDB()
    // @ts-ignore
    const fetchedDesignData = await Design.find({
      _id: { $in: onlyDesignIdArray },
      orgId: new mongoose.Types.ObjectId(orgId),
    });
    // console.log("fetchedDesignData", fetchedDesignData);
    const updatedDesignData = fetchedDesignData.map((design: any, index: number) => {
      const designDoc = design.toObject();
    
      return {
        ...designDoc,
        designPrice: designData[index].designPrice,
        designCurrency: designData[index].designPriceCurrency,
        designUnit: designData[index].designUnit,
      };
    });

    const parsedDesignData = designDataZod.safeParse(updatedDesignData);
    // console.log("finalDesignData", parsedDesignData.data);

    if (!parsedDesignData.success) {
      return NextResponse.json({ msg: "Invalid request body", success: false, error: parsedDesignData.error }, { status: 400 });
    }

    // Dynamically import the selected template
    const templateImport = templates[Number(pdfTemplateId)];
    if (!templateImport) {
      return NextResponse.json({ error: "Invalid template ID" }, { status: 400 });
    }
    const { default: SelectedTemplate } = await templateImport();

    // Ensure SelectedTemplate is a valid React component
    if (typeof SelectedTemplate !== 'function') {
      throw new Error("SelectedTemplate is not a valid React component");
    }

    const pdfBuffer = await renderToBuffer(
      // @ts-ignore
      React.createElement<TemplateProps>(SelectedTemplate, { templateData: parsedDesignData.data, orgEmail, orgName })
    );
    // Create a temporary file path in the 'output' folder
    const fileName = `${orgId}/pdf${Date.now()}.pdf`;
    const result = await uploadBufferToCloudinary(pdfBuffer, fileName)
    // const uploadedFileData = await bufferFileUpload(pdfBuffer, fileName, orgId, pdfBuffer.length)
    // console.log("uploadedFileData", uploadedFileData);
    
    // Return the link to the generated PDF
    return NextResponse.json({ link: result.secure_url }, { status: 200 });
  } catch (error:any) {
    console.error("Error generating PDF:", error.message);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
