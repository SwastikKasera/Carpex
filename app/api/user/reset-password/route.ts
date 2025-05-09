import connectDB from "@/db/connection";
import { Organization } from "@/db/schema/OrganizationSchema";
import jwt from "jsonwebtoken"
import { NextRequest, NextResponse } from "next/server";
import bcrypt from 'bcrypt'

export async function POST (req:NextRequest) {
    const body = await req.json() as any;
    const { password, token } = body;
    if (!password || !token) {
        return NextResponse.json({ msg: "Password and token are required" }, { status: 400 });
    }
    await connectDB()
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET!) as any;
    if (!decodedToken) {
        return NextResponse.json({ msg: "Invalid or expired token" }, { status: 401 });
    }
    const orgId = decodedToken.orgId;
    // @ts-ignore
    const org = await Organization.findById(orgId);
    if (!org) {
        return NextResponse.json({ msg: "Organization not found" }, { status: 404 });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    org.orgPassword = hashedPassword;
    await org.save();
    
    return NextResponse.json({ msg: "Password reset successfully" }, { status: 200 });
}