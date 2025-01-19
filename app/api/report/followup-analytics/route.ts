import connectDB from "@/db/connection";
import { Email } from "@/db/schema/EmailSchema";
import moment from "moment";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest){
    const orgId = req.nextUrl.searchParams.get("orgId");
  const days = req.nextUrl.searchParams.get("days");

  if (!orgId) {
    return NextResponse.json(
      {
        msg: "orgid not found in follow-up email analytics",
      },
      { status: 400 }
    );
  }

  const dateFilter: Date | null = days ? moment().subtract(parseInt(days), "days").toDate() : null;

  const filter: { orgId: string; followUpEmailId: { $exists: boolean }; createdAt?: { $gte: Date } } = {
    orgId,
    followUpEmailId: { $exists: true },
  };
  if (dateFilter) {
    filter.createdAt = { $gte: dateFilter };
  }

  try {
    await connectDB();

    // @ts-ignore
    const followUpEmails: Array<{
      emailSeen: boolean;
      pdfSeen: boolean;
      pdfDownloaded: boolean;
    //   @ts-ignore
    }> = await Email.find(filter);

    if (!followUpEmails) {
      return NextResponse.json({
        msg: "Follow-up emails not found in analytics",
      });
    }

    // Total follow-up emails sent
    const totalFollowUpEmails = followUpEmails.length;

    // Total follow-up emails seen (opened)
    const totalFollowUpSeen = followUpEmails.filter((email) => email.emailSeen).length;

    // Total follow-up PDFs seen
    const totalFollowUpPdfSeen = followUpEmails.filter((email) => email.pdfSeen).length;

    // Total follow-up PDFs downloaded
    const totalFollowUpPdfDownloaded = followUpEmails.filter((email) => email.pdfDownloaded).length;

    // Follow-up open rate calculation
    const followUpOpenRate = ((totalFollowUpSeen / totalFollowUpEmails) * 100).toFixed(2);

    // Follow-up PDF view rate calculation
    const followUpPdfViewRate = ((totalFollowUpPdfSeen / totalFollowUpEmails) * 100).toFixed(2);

    // Follow-up PDF download rate calculation
    const followUpPdfDownloadRate = ((totalFollowUpPdfDownloaded / totalFollowUpEmails) * 100).toFixed(2);

    // Response
    return NextResponse.json(
      {
        totalFollowUpEmails,
        totalFollowUpSeen,
        totalFollowUpPdfSeen,
        totalFollowUpPdfDownloaded,
        followUpOpenRate: `${followUpOpenRate}%`,
        followUpPdfViewRate: `${followUpPdfViewRate}%`,
        followUpPdfDownloadRate: `${followUpPdfDownloadRate}%`,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json({
      msg: "Server error in follow-up email analytics",
      error: error.message,
    });
  }
}