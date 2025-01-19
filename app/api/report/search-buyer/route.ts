import connectDB from "@/db/connection"
import { Workflow } from "@/db/schema/WorkflowSchema"
import { NextRequest, NextResponse } from "next/server"
import mongoose from "mongoose"

export async function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId")
  const buyerId = req.nextUrl.searchParams.get("buyerId")
  const startDate = req.nextUrl.searchParams.get("startdate")
  const endDate = req.nextUrl.searchParams.get("enddate")

  if (!orgId || !startDate || !endDate || !buyerId) {
    return NextResponse.json(
      {
        msg: "All fields (orgId, startdate, enddate, buyerId) are necessary",
      },
      { status: 400 }
    )
  }

  try {
    await connectDB()
    
    const baseQuery: any = {
      orgId: new mongoose.Types.ObjectId(orgId),
      createdAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
      isDeleted: false
    }

    if (buyerId) {
      baseQuery["buyerData.buyerId"] = new mongoose.Types.ObjectId(buyerId)
    }
    // @ts-ignore
    let workflows = await Workflow.find(baseQuery)
    .populate([
      { 
        path: "buyerData.buyerId",
        select: "companyName email country"
      },
      { 
        path: "buyerData.agentId",
        select: "name email"
      },
      { 
        path: "designData.designId",
      }
    ])
    .lean()

    if (!workflows.length) {
      return NextResponse.json(
        { msg: "No workflows match the search criteria" },
        { status: 200 }
      )
    }

    // Filter buyerData to only include matching buyerId
    if (buyerId) {
      workflows = workflows.map((workflow:any) => ({
        ...workflow,
        buyerData: workflow.buyerData.filter((buyer:any) => 
          buyer.buyerId?._id.toString() === buyerId
        )
      }))
    }

    return NextResponse.json(
      { msg: "Workflows found", workflows },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error in workflow search:", error)
    return NextResponse.json(
      { msg: "Server Error in fetching workflows", error: error.message },
      { status: 500 }
    )
  }
}