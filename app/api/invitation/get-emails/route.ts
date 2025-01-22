import connectDB from "@/db/connection"
import { InvitationEmail } from "@/db/schema/InvitationEmail"
import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId")
  if (!orgId) {
    return NextResponse.json(
      {
        msg: "Org Id is required",
      },
      { status: 400 }
    )
  }

  try {
    await connectDB()
    // @ts-ignore
    const invitationEmail = await InvitationEmail.find({ orgId })
    if (!invitationEmail) {
      return NextResponse.json(
        {
          msg: "No Invitation Email found",
        },
        { status: 200 }
      )
    }
    return NextResponse.json(
      {
        msg: "Fetched all Invitational Emails",
        invitationEmail,
      },
      { status: 200 }
    )
  } catch (error: any) {
    return NextResponse.json(
      {
        msg: "Server Error in fetching Invitational emails",
        error: error.message,
      },
      { status: 500 }
    )
  }
}
