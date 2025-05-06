import { NextRequest, NextResponse } from "next/server";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Organization } from "@/db/schema/OrganizationSchema";
import connectDB from "@/db/connection";
import { Team } from "@/db/schema/TeamSchema";
import moment from "moment";
export const dynamic = 'force-dynamic';
const JWT_SECRET = process.env.JWT_SECRET!

export async function POST(req: NextRequest) {
    const body = await req.json() as any;
    console.log(body);
    
    const { orgCode, email, password } = body;

    if (!orgCode || !email || !password) {
        return NextResponse.json({ msg: "All fields are required" }, { status: 400 });
    }

    await connectDB();

    try {
        // @ts-ignore
        const getOrg = await Organization.findOne({ orgCode, orgEmail: email });
        if(getOrg.planExpiresAt < moment()){
            console.log("plan expired")
            return NextResponse.json({
                msg:"Your Plan Validity is expired. Contact us!"
            }, {status: 400})
        }
        if(getOrg.accountType === "block"){
            return NextResponse.json({
                msg: "Admin has blocked your account. Contact Us"
            }, {status: 401})
        }
        if (getOrg) {
            // Organization login
            const isPasswordValid = await bcrypt.compare(password, getOrg.orgPassword);
            if (!isPasswordValid) {
                return NextResponse.json({ msg: "Invalid credentials" }, { status: 401 });
            }

            // Create JWT payload for admin
            const payload = {
                orgId: getOrg._id,
                role: "admin",
                planType: getOrg.planType,
                accountType: getOrg.accountType,
            };

            // Generate JWT token (expires in 16 hours)
            const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });

            // Set the cookie in the response
            const response = NextResponse.json({ msg: "Login successful (admin)", orgId:getOrg._id }, { status: 200 });
            response.cookies.set("token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 16 * 60 * 60,
            });

            return response;
        }

        // @ts-ignore
        const getTeamMember = await Team.findOne({ email, orgCode });
        if (getTeamMember) {
            // Verify password for team member
            const isPasswordValid = await bcrypt.compare(password, getTeamMember.password);
            if (!isPasswordValid) {
                return NextResponse.json({ msg: "Invalid credentials" }, { status: 401 });
            }

            // Create JWT payload for team member
            const payload = {
                orgId: getTeamMember.orgId,
                role: getTeamMember.role,
                planType: "essential",
                accountType: "demo", 
            };

            // Generate JWT token (expires in 16 hours)
            const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "16h" });

            // Set the cookie in the response
            const response = NextResponse.json({ msg: "Login successful (team)" }, { status: 200 });
            response.cookies.set("token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 16 * 60 * 60,
            });

            return response;
        }

        // If neither organization nor team member matches
        return NextResponse.json({ msg: "Invalid email or organization code" }, { status: 404 });

    } catch (error:any) {
        console.error("Error during login:", error.message);
        return NextResponse.json({
            msg: "Server error during login",
            error: error.message,
        }, { status: 500 });
    }
}