import connectDB from "@/db/connection";
import { Design } from "@/db/schema/DesignSchema";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId");
  const search = req.nextUrl.searchParams.get("search");
  const page = parseInt(req.nextUrl.searchParams.get("page") || "1", 10); // Default to page 1
  const limit = parseInt(req.nextUrl.searchParams.get("limit") || "10", 10); // Default to 10 items per page

  if (!orgId) {
    return NextResponse.json(
      {
        msg: "org id not found in design",
      },
      { status: 400 }
    );
  }

  await connectDB();

  try {
    const searchFilter: any = { orgId, isDeleted:false };
    if (search) {
      searchFilter.designNo = { $regex: search, $options: "i" }; // Case-insensitive regex search
    }
    const totalDesigns = await Design.countDocuments(searchFilter); // Count total designs for the orgId
    const totalPages = Math.ceil(totalDesigns / limit);
    //@ts-ignore
    const designs = await Design.find(searchFilter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit) // Skip the previous pages
      .limit(limit); // Limit the number of items

    if (!designs || designs.length === 0) {
      return NextResponse.json(
        {
          msg: "No designs found",
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        msg: "Designs Found",
        designs,
        pagination: {
          totalDesigns,
          totalPages,
          currentPage: page,
          limit,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        msg: "Server error in finding designs",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
