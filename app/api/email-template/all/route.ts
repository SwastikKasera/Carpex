import connectDB from "@/db/connection"
import { EmailTemplate } from "@/db/schema/EmailTemplate"
import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId")
  const typeFilter = req.nextUrl.searchParams.get("type")

  if (!orgId) {
    return NextResponse.json({ msg: "Missing orgId" }, { status: 400 })
  }

  try {
    // Construct the query
    const query = { orgId, isDeleted:false }

    if (typeFilter) {
      const types = typeFilter.split(",")
    // @ts-ignore
      query.type = { $in: types }
    }

    await connectDB()
    // @ts-ignore
    const emailTemplates = await EmailTemplate.find(query)

    return NextResponse.json({msg: "Fetched Email Templates",emailTemplates,},{ status: 200 })
  } catch (error) {
    console.error("Error fetching email templates:", error)

    return NextResponse.json({ msg: "Failed to fetch email templates" }, { status: 500 })
  }
}
