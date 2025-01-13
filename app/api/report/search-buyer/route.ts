import connectDB from "@/db/connection";
import { Workflow } from "@/db/schema/WorkflowSchema";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId");
  const search = req.nextUrl.searchParams.get("search"); // Search term for buyer email or name

  if (!orgId) {
      return NextResponse.json({
          msg: "orgId is required",
      }, { status: 400 });
  }

  try {
      await connectDB();

      // Step 1: Define the filter conditions
      const searchRegex = new RegExp(search || "", "i"); // Case-insensitive regex
      const query = {
          orgId,
          $or: [
              { "buyerData.buyerId.contactPerson": { $regex: searchRegex } },
              { "buyerData.buyerEmail": { $elemMatch: { $regex: searchRegex } } },
          ],
      };

      // Step 2: Fetch filtered workflows and populate required fields
      // @ts-ignore
      const workflows = await Workflow.find(query).populate([
          { path: "designData.designId" },
          { path: "buyerData.buyerId" },
          { path: "buyerData.agentId" },
      ]);

      if (!workflows.length) {
          return NextResponse.json({
              msg: "No workflows match the search criteria",
          }, { status: 200 });
      }

      // Step 3: Return the filtered workflows
      return NextResponse.json({
          msg: "Workflows found",
          workflows,
      }, { status: 200 });
  } catch (error: any) {
      return NextResponse.json({
          msg: "Server Error in fetching workflows",
          error: error.message,
      }, { status: 500 });
  }
}
