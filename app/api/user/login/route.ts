import { NextRequest, NextResponse } from "next/server";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Organization } from "@/db/schema/OrganizationSchema";
import connectDB from "@/db/connection";
import { Team } from "@/db/schema/TeamSchema";
import moment from "moment";

export const dynamic = 'force-dynamic';

// Make sure JWT_SECRET is properly handled
const JWT_SECRET = process.env.JWT_SECRET || 'swastik';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json() as any;
        console.log(body);
       
        const { orgCode, email, password } = body;
        if (!orgCode || !email || !password) {
            return NextResponse.json({ msg: "All fields are required" }, { status: 400 });
        }

        await connectDB();
        
        // Find organization
        // @ts-ignore
        const getOrg = await Organization.findOne({ orgCode, orgEmail: email });
        
        if (getOrg) {
            // Check plan expiration
            if (getOrg.planExpiresAt && moment(getOrg.planExpiresAt).isBefore(moment())) {
                console.log("plan expired");
                return NextResponse.json({
                    msg: "Your Plan Validity is expired. Contact us!"
                }, {status: 400});
            }
            
            // Check if account is blocked
            if (getOrg.accountType === "block") {
                return NextResponse.json({
                    msg: "Admin has blocked your account. Contact Us"
                }, {status: 401});
            }
            
            // Organization login - verify password
            const isPasswordValid = await bcrypt.compare(password, getOrg.orgPassword);
            if (!isPasswordValid) {
                return NextResponse.json({ msg: "Invalid credentials" }, { status: 401 });
            }
            
            // Create JWT payload for admin
            const payload = {
                orgId: getOrg._id.toString(), // Ensure _id is converted to string
                role: "admin",
                planType: getOrg.planType || "default",
                accountType: getOrg.accountType || "default",
            };
            
            // Generate JWT token (expires in 8 hours)
            const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });
            
            // Set the cookie in the response
            const response = NextResponse.json({ 
                msg: "Login successful (admin)", 
                orgId: getOrg._id.toString() 
            }, { status: 200 });
            
            response.cookies.set("token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 8 * 60 * 60, // 8 hours in seconds
            });
            
            return response;
        }

        // Try to find team member if no organization was found
        //@ts-ignore
        const getTeamMember = await Team.findOne({ email, orgCode });
        
        if (getTeamMember) {
            // Verify password for team member
            const isPasswordValid = await bcrypt.compare(password, getTeamMember.password);
            if (!isPasswordValid) {
                return NextResponse.json({ msg: "Invalid credentials" }, { status: 401 });
            }
            
            // Create JWT payload for team member
            const payload = {
                orgId: getTeamMember.orgId.toString(), // Ensure orgId is converted to string
                role: getTeamMember.role || "member",
                planType: "essential",
                accountType: "demo",
            };
            
            // Generate JWT token (expires in 16 hours)
            const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "16h" });
            
            // Set the cookie in the response
            const response = NextResponse.json({ 
                msg: "Login successful (team)", 
                orgId: getTeamMember.orgId.toString() 
            }, { status: 200 });
            
            response.cookies.set("token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 16 * 60 * 60, // 16 hours in seconds
            });
            
            return response;
        }
        
        // If neither organization nor team member matches
        return NextResponse.json({ msg: "Invalid email or organization code" }, { status: 404 });
    } catch (error: any) {
        console.error("Error during login:", error);
        return NextResponse.json({
            msg: "Server error during login",
            error: error.message || "Unknown error",
        }, { status: 500 });
    }
}