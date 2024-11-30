import { NextRequest, NextResponse } from "next/server";
import { Organization } from '@/db/schema/OrganizationSchema'
import connectDB from "@/db/connection";

interface IOrganization {
    orgName: string;
    orgEmail: string;
    orgPassword: string;
    orgPhone: string;
    orgWebsite: string;
}

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const body = await req.json() as IOrganization;
        const organization = new Organization(body);
        await organization.save();
        return NextResponse.json(organization, { status: 200 });
    } catch (error:any) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}

export async function GET(req: NextRequest) {
    try {
        await connectDB();
        const { searchParams } = new URL(req.url);
        const orgId = searchParams.get('orgId');

        if (orgId) {
            //@ts-ignore
            const organization = await Organization.findOne({ _id: orgId });
            if (!organization) {
                return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
            }
            return NextResponse.json(organization, { status: 200 });
        } else {
            //@ts-ignore
            const organizations = await Organization.find();
            return NextResponse.json(organizations, { status: 200 });
        }
    } catch (error:any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        await connectDB();
        const body = await req.json() as IOrganization;
        const { searchParams } = new URL(req.url);
        const orgId = searchParams.get('orgId');

        if (!orgId) {
            return NextResponse.json({ error: 'orgId is required' }, { status: 400 });
        }

            //@ts-ignore
        const organization = await Organization.findOneAndUpdate(
            { _id: orgId },
            body,
            { new: true, runValidators: true }
        );

        if (!organization) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        return NextResponse.json(organization, { status: 200 });
    } catch (error:any) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        await connectDB();
        const { searchParams } = new URL(req.url);
        const orgId = searchParams.get('orgId');

        if (!orgId) {
            return NextResponse.json({ error: 'orgId is required' }, { status: 400 });
        }

            //@ts-ignore
        const organization = await Organization.findOneAndDelete({ _id: orgId });

        if (!organization) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Organization deleted successfully' }, { status: 200 });
    } catch (error:any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}