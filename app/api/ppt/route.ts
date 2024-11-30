import { renderToStream } from "@react-pdf/renderer";
import fs from "fs";
import path from "path";
import { promisify } from "util";
import { NextRequest, NextResponse } from "next/server";
import React from "react";

// Asynchronous file system write
const writeFile = promisify(fs.writeFile);

// Define your templates dynamically with a type that allows number indexing
const templates: Record<number, () => Promise<any>> = {
  1: () => import("@/templates/template1"), // Dynamic import
  2: () => import("@/templates/template2"),
};

interface RequestBody {
    templateId: number;
    data: any; // Adjust 'any' to a more specific type if possible
  }

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as RequestBody;
    const { templateId, data } = body;

    // Validate templateId
    if (!templateId || !templates[templateId]) {
      return NextResponse.json(
        { error: "Invalid template ID" },
        { status: 400 }
      );
    }

    // Dynamically import the selected template
    const { default: SelectedTemplate } = await templates[templateId]();

    // Ensure SelectedTemplate is a valid React component
    if (typeof SelectedTemplate !== 'function') {
      throw new Error("SelectedTemplate is not a valid React component");
    }

    // Generate PDF stream using @react-pdf/renderer
    const pdfStream = await renderToStream(
      React.createElement(SelectedTemplate, data)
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
