import connectDB from "@/db/connection"
import moment from "moment"
import { NextRequest, NextResponse } from "next/server"
import { Email } from "@/db/schema/EmailSchema"; // Import the Email model

export async function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId");
  const days = req.nextUrl.searchParams.get("days");

  if (!orgId) {
    return NextResponse.json(
      {
        msg: "orgid not found in email analytics",
      },
      { status: 400 }
    );
  }

  const dateFilter: Date | null = days ? moment().subtract(parseInt(days), "days").toDate() : null;

  const filter: { orgId: string; createdAt?: { $gte: Date } } = { orgId };
  if (dateFilter) {
    filter.createdAt = { $gte: dateFilter };
  }

  try {
    await connectDB();

    // @ts-ignore
    const emails: Array<{
      emailSeen: boolean;
      pdfSeen: boolean;
      pdfDownloaded: boolean;
    //   @ts-ignore
    }> = await Email.find(filter);

    if (!emails) {
      return NextResponse.json({
        msg: "Emails not found in analytics",
      });
    }

    // Total emails sent
    const totalEmails = emails.length;

    // Total emails seen (opened)
    const totalSeen = emails.filter((email) => email.emailSeen).length;

    // Total PDFs seen
    const totalPdfSeen = emails.filter((email) => email.pdfSeen).length;

    // Open rate calculation
    const openRate = ((totalSeen / totalEmails) * 100).toFixed(2);

    // PDF view rate calculation
    const pdfViewRate = ((totalPdfSeen / totalEmails) * 100).toFixed(2);

    // Response
    return NextResponse.json(
      {
        totalEmails,
        totalSeen,
        totalPdfSeen,
        openRate: `${openRate}%`,
        pdfViewRate: `${pdfViewRate}%`,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json({
      msg: "Server error in email-analytics",
      error: error.message,
    });
  }
}
