import { z } from "zod";
import { Invitation } from "@/db/schema/InvitationSchema";
import { NextRequest, NextResponse } from "next/server";
import { FilterQuery } from "mongoose";
import connectDB from "@/db/connection";
import { initializePulseCron } from "@/utils/pulsecron";

// Zod schemas for validation
const invitationZod = z.object({
  invitationName: z.string(),
  invitationEmailTemplateId: z.string(),
  invitationList: z.array(
    z.object({
      buyerId: z.string(),
      buyerEmail: z.array(z.string()),
    })
  ),
  scheduleDate: z.string(),
  scheduleTime: z.string(),
  timestamp: z.string(),
  orgId: z.string(),
});


// Create Invitation
export async function POST(req: NextRequest) {
    const body = await req.json();
    const parsedBody = invitationZod.safeParse(body);
    if(!parsedBody.success) {
        return NextResponse.json({ error: parsedBody.error }, {status: 400});
    }
    console.log("timestamp", parsedBody.data.timestamp)
    try {
        await connectDB()
        const invitation = new Invitation(parsedBody.data);
        await invitation.save();
        const pulsecron = await initializePulseCron();
        await pulsecron.schedule("now", "start-invitation", {data: parsedBody.data, invitationId: invitation._id.toString()});
        return NextResponse.json({ msg: "Invitation Created and sent" }, {status: 200});
    } catch (error:any) {
        return NextResponse.json({ error: error.message }, {status: 500});
    }
}

export async function GET(req: NextRequest): Promise<NextResponse> {
    try {
      const { searchParams } = req.nextUrl;
  
      const invitationName: string | null = searchParams.get("invitationName");
      const invitationStatus: string | null = searchParams.get("invitationStatus");
      const orgId: string | null = searchParams.get("orgId");
      
      if(!orgId){
        return NextResponse.json({
          msg:"org id not found"
        }, {status:300})
      }
      // Build filters for the aggregation pipeline
      const matchStage: Record<string, any> = {isDeleted:false};
      if (invitationName) {
        matchStage.invitationName = { $regex: invitationName, $options: "i" };
      }
      if (orgId) {
        matchStage.orgId = orgId;
      }
  
      const pipeline: Record<string, any>[] = [
        { $match: matchStage }, // Match stage for filtering documents
      ];
  
      if (invitationStatus) {
        pipeline.push(
          {
            $addFields: {
              invitationList: {
                $filter: {
                  input: "$invitationList",
                  as: "item",
                  cond: { $eq: ["$$item.invitationStatus", invitationStatus] },
                },
              },
            },
          }
        );
      }
  
      // Execute the aggregation pipeline
      // @ts-ignore
      const invitations = await Invitation.aggregate(pipeline);
  
      return NextResponse.json(invitations, { status: 200 });
    } catch (error: unknown) {
      console.error("Error fetching invitations:", error);
      return NextResponse.json(
        {
          msg: "Error fetching invitations",
          error: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 500 }
      );
    }
}
  

// Get Invitations with filters
export async function DELETE(req: NextRequest){
    const body = await req.json() as any;
    const { orgId, invitationId } = body;
    try {
        await connectDB();
        // @ts-ignore
        const invitation = await Invitation.findOneAndDelete({ orgId, _id: invitationId });
        if(!invitation) {
            return NextResponse.json({ error: "Invitation not found" }, {status: 404});
        }
        return NextResponse.json({ msg: "Invitation deleted successfully" }, {status: 200});
    } catch (error:any) {
        return NextResponse.json({ error: error.message }, {status: 500});
    }
}