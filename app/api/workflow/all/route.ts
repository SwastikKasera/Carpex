import connectDB from "@/db/connection"
import { Workflow } from "@/db/schema/WorkflowSchema"
import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId")

  if (!orgId) {
    return NextResponse.json(
      {
        msg: "OrgId not found",
      },
      { status: 400 }
    )
  }

  try {
    await connectDB()
    // @ts-ignore
    const workflow = await Workflow.find({ orgId }).select("name createdAt updatedAt orgId")
    if (!workflow) {
      return NextResponse.json(
        {
          msg: "workflows not found",
        },
        { status: 401 }
      )
    }
    return NextResponse.json(
      {
        msg: "Workflow found",
        workflow,
      },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json(
      {
        msg: "Server error in workflow",
      },
      { status: 500 }
    )
  }
}
