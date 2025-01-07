// @ts-nocheck
import { NextRequest, NextResponse } from "next/server";
import { Email } from "@/db/schema/EmailSchema"
import connectDB from "@/db/connection";

export async function GET(req: NextRequest) {
  try {
    // Parse query parameters
    const url = new URL(req.url);
    const orgId = url.searchParams.get("orgId");
    const to = url.searchParams.get("to");
    const from = url.searchParams.get("from");
    const subject = url.searchParams.get("subject");
    const emailSent = url.searchParams.get("emailSent") ?? "true";
    const emailSeen = url.searchParams.get("emailSeen");
    const pdfSeen = url.searchParams.get("pdfSeen");
    const pdfDownloaded = url.searchParams.get("pdfDownloaded");
    const search = url.searchParams.get("search");
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "10", 10);
    // Ensure orgId is provided
    if (!orgId) {
      return NextResponse.json(
        { message: "orgId is required" },
        { status: 400 }
      );
    }

    // Connect to the database
    await connectDB();

    // Build the query object
    const query = { orgId };

    if (to) query.to = { $in: to.split(",") };
    if (from) query.from = from;
    if (subject) query.subject = { $regex: subject, $options: "i" }; // Case-insensitive regex search
    if (emailSent !== undefined) query.emailSent = emailSent === "true";
    if (emailSeen !== undefined) query.emailSeen = emailSeen === "true";
    if (pdfSeen !== undefined) query.pdfSeen = pdfSeen === "true";
    if (pdfDownloaded !== undefined) query.pdfDownloaded = pdfDownloaded === "true";

    // Apply full-text search (if search is provided)
    if (search) {
      query.$or = [
        { to: { $regex: search, $options: "i" } },
        { from: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } },
        { html: { $regex: search, $options: "i" } },
      ];
    }

    // Pagination
    const skip = (page - 1) * limit;

    // Fetch emails with filters, search, and pagination
    // @ts-ignore
    const emails = await Email.find(query).skip(skip).limit(limit);

    // Count total documents for pagination metadata
    const total = await Email.countDocuments(query);

    // Return response
    return NextResponse.json({
      data: emails,
      meta: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching emails:", error);
    return NextResponse.json(
      { message: "An error occurred while fetching emails." },
      { status: 500 }
    );
  }
}
