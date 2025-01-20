import { NextRequest, NextResponse } from "next/server";
import bcrypt from 'bcrypt'
import { Organization } from "@/db/schema/OrganizationSchema";
import connectDB from "@/db/connection";
import moment from "moment";

export async function POST(req: NextRequest) {
    const body = await req.json() as any
    const {orgName, orgEmail, orgPassword, orgWebsite, orgPhone, orgCode} = body.data
    console.log(body.data);
    
    if (!orgName || !orgEmail || !orgPassword || !orgWebsite || !orgPhone || !orgCode) {
        return NextResponse.json({ msg: "All fields are required" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(orgPassword, 10);
    await connectDB()
    // @ts-ignore
    const isUserExist = await Organization.findOne({orgEmail})
    console.log(isUserExist)
    if(isUserExist){
        return NextResponse.json({
            msg:"Email already exist"
        }, {status: 300})
    }
    try {
        const savedOrg = new Organization({
            orgName,
            orgEmail,
            orgWebsite,
            orgPhone,
            orgCode,
            orgPassword:hashedPassword,
            planExpiresAt: moment().add(30, 'days')
        })
        await savedOrg.save()
        return NextResponse.json({
            msg:"Org Data saved successfully",
            orgid: savedOrg._id
        }, {status: 200})
    } catch (error:any) {
        console.log(error.message)
        return NextResponse.json({
            msg:"Server Error while saving org data",
            error: error.message
        }, {status:500})
    }
}