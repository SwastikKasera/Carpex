// @ts-nocheck
import { NextRequest, NextResponse } from "next/server";
import { Email } from "@/db/schema/EmailSchema"
import connectDB from "@/db/connection";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    // Parse query parameters
    const orgId = req.nextUrl.searchParams.get("orgId");
    const to = req.nextUrl.searchParams.get("to");
    const from = req.nextUrl.searchParams.get("from");
    const subject = req.nextUrl.searchParams.get("subject");
    const emailSent = req.nextUrl.searchParams.get("emailSent") ?? "true";
    const emailSeen = req.nextUrl.searchParams.get("emailSeen");
    const pdfSeen = req.nextUrl.searchParams.get("pdfSeen");
    const pdfDownloaded = req.nextUrl.searchParams.get("pdfDownloaded");
    const search = req.nextUrl.searchParams.get("search");
    const page = parseInt(req.nextUrl.searchParams.get("page") || "1", 10);
    const limit = parseInt(req.nextUrl.searchParams.get("limit") || "20", 20);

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
    const query = { orgId, isDeleted:false };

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
    const emails = await Email.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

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
