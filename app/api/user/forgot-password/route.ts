import connectDB from "@/db/connection";
import { Organization } from "@/db/schema/OrganizationSchema";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken"
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST (req:NextRequest) {
    const body = await req.json() as any;
    const { email, orgCode } = body;
    if (!email || !orgCode) {
        return NextResponse.json({ msg: "Email and Organisation Code is required" }, { status: 400 });
    }
    await connectDB();
    // @ts-ignore
    const org = await Organization.findOne({orgEmail:email, orgCode})
    if (!org) {
        return NextResponse.json({ msg: "Organization not found" }, { status: 404 });
    }

    const token = await jwt.sign(
        { email: org.email, orgId: org._id },
        process.env.JWT_SECRET!,
        { expiresIn: "10m" }
      )
    
      const resetUrl = `${process.env.NEXT_PUBLIC_URL}/reset-password?resettoken=${token}`

      const { data, error } = await resend.emails.send({
        from: 'Prudy AI <reset-password@prudyai.com>',
        to: `${org.orgEmail}`,
        subject: 'Reset Your Password',
        html: `<p>Click here to reset your password:<a href="${resetUrl}">Reset Password</a></p>`,
      });
    
      if (error) {
        return NextResponse.json(error, { status: 400 });
      }
    
      return NextResponse.json(data, {status: 200});
}