import { renderToStream } from "@react-pdf/renderer";
import fs from "fs";
import path from "path";
import { promisify } from "util";
import { NextRequest, NextResponse } from "next/server";
import React from "react";
import { Design } from "@/db/schema/DesignSchema";
import { z } from "zod";

// Asynchronous file system write
const writeFile = promisify(fs.writeFile);

// Define your templates dynamically with a type that allows number indexing
const templates: Record<number, () => Promise<any>> = {
  1: () => import("@/templates/template1"), // Dynamic import
  2: () => import("@/templates/template2"),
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
    groundColor: z.string(),
    borderColor: z.string(),
    carpetShape: z.enum(["rectangle", "square", "round"]),
    size: z.object({
      width: z.number(),
      height: z.number(),
    }),
    color: z.string(),
    woolenyarn: z.string(),
    cottonyarn: z.string(),
    price: z.string(),
    carpetPic: z.string(),
    carpetZoomPic: z.string(),
    designPrice: z.string(),
    designCurrency: z.string(),
    designUnit: z.string(),
    orgId: z.string()
  }));

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as RequestBody;
    const { pdfTemplateId, designData, orgId } = body;

    // Validate pdfTemplateId
    if (!pdfTemplateId || !templates[pdfTemplateId]) {
      return NextResponse.json(
        { error: "Invalid template ID" },
        { status: 400 }
      );
    }
    const onlyDesignIdArray = designData.map((d:any) => d.designId);
    // @ts-ignore
    const fetchedDesignData = await Design.find({_id: { $in: onlyDesignIdArray }, orgId});
    const updatedDesignData = fetchedDesignData.map((design: any) => ({
      ...design,
      designPrice: design.designPrice,
      designCurrency: design.designCurrency,
      designUnit: design.designUnit,
    }));

    console.log("updatedDesignData", updatedDesignData);
    const parsedDesignData = designDataZod.safeParse(updatedDesignData);
    if (!parsedDesignData.success) {
      return NextResponse.json({ msg: "Invalid request body", success: false, error: parsedDesignData.error }, { status: 400 });
    }

    // Dynamically import the selected template
    const { default: SelectedTemplate } = await templates[pdfTemplateId]();

    // Ensure SelectedTemplate is a valid React component
    if (typeof SelectedTemplate !== 'function') {
      throw new Error("SelectedTemplate is not a valid React component");
    }

    // Generate PDF stream using @react-pdf/renderer
    const pdfStream = await renderToStream(
      React.createElement(SelectedTemplate, updatedDesignData)
    );

    // Create a temporary file path in the 'output' folder
    const fileName = `pdf-${Date.now()}.pdf`;
    const filePath = path.join(process.cwd(), "output", fileName);

    // Save PDF stream to a file
    const writeStream = fs.createWriteStream(filePath);
    pdfStream.pipe(writeStream);

    await new Promise((resolve, reject) => {
      writeStream.on("finish", resolve);
      writeStream.on("error", reject);
    });

    // Return the link to the generated PDF
    return NextResponse.json({ link: `/output/${fileName}` }, { status: 200 });
  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
