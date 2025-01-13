import connectDB from "@/db/connection";
import { Workflow } from "@/db/schema/WorkflowSchema";
import { Design } from "@/db/schema/DesignSchema";
import { NextRequest, NextResponse } from "next/server";
import moment from 'moment';

export async function GET(req: NextRequest) {
    const orgId = req.nextUrl.searchParams.get("orgId");
    const designNo = req.nextUrl.searchParams.get("designNo");
    const days = req.nextUrl.searchParams.get("days"); // Number of past days to filter

    if (!orgId) {
        return NextResponse.json({
            msg: "orgId is required",
        }, { status: 400 });
    }

    try {
        await connectDB();

        // Create date filter if days parameter is provided
        const dateFilter = days ? {
            scheduleDate: {
                $gte: moment().subtract(Number(days), 'days').startOf('day').toDate(),
                $lte: moment().endOf('day').toDate()
            }
        } : {};

        // Find designs with orgId and optionally designNo (applying regex to the database directly)
        const designQuery = { 
            orgId,
            ...(designNo && { designNo: { $regex: designNo, $options: 'i' } })
        };
        // @ts-ignore
        const matchingDesigns = await Design.find(designQuery).select('_id');

        if (matchingDesigns.length === 0) {
            return NextResponse.json({
                msg: "No designs found matching the provided criteria",
                searchTerm: designNo,
                dateRange: days ? `Last ${days} days` : 'All time',
            }, { status: 200 });
        }

        const matchingDesignIds = matchingDesigns.map((design: any) => design._id);

        // Find workflows with matching designs and date range
        // @ts-ignore
        const workflows = await Workflow.find({
            orgId,
            'designData.designId': { $in: matchingDesignIds },
            ...dateFilter
        })
        .populate([
            {
                path: 'designData.designId',
                select: 'designNo quality groundcolor bordercolor carpetshape carpetsize woolenyarn cottonyarn'
            },
            {
                path: 'buyerData.buyerId',
                select: 'companyName email contactPerson'
            },
            {
                path: 'buyerData.agentId',
                select: 'name email'
            }
        ]);

        if (!workflows.length) {
            return NextResponse.json({
                msg: "No workflows found with the given designs and criteria",
                searchTerm: designNo,
                dateRange: days ? `Last ${days} days` : 'All time',
            }, { status: 200 });
        }

        // Transform workflows - using single-level maps where possible
        const formattedResponse = workflows.map((workflow: any) => {
            // Filter matching designs
            const filteredDesigns = workflow.designData.filter((design: any) =>
                !designNo || design.designId?.designNo.toLowerCase().includes(designNo.toLowerCase())
            );

            return {
                workflowId: workflow._id,
                workflowName: workflow.name,
                scheduledDate: workflow.scheduleDate,
                designs: filteredDesigns.map((design: any) => ({
                    designNo: design.designId?.designNo,
                    quality: design.designId?.quality,
                    price: design.designPrice,
                    currency: design.designPriceCurrency,
                    unit: design.designUnit,
                    specifications: {
                        groundColor: design.designId?.groundcolor,
                        borderColor: design.designId?.bordercolor,
                        shape: design.designId?.carpetshape,
                        size: design.designId?.carpetsize,
                        woolenYarn: design.designId?.woolenyarn,
                        cottonYarn: design.designId?.cottonyarn
                    }
                })),
                buyers: workflow.buyerData.map((buyer: any) => ({
                    companyName: buyer.buyerId?.companyName,
                    contactPerson: buyer.buyerId?.contactPerson,
                    email: buyer.buyerEmail,
                    agents: buyer.agentId?.map((agent: any) => ({
                        name: agent.name,
                        email: agent.email
                    })) || []
                }))
            };
        });

        return NextResponse.json({
            msg: "Designs and their associated buyers found",
            dateRange: days ? `Last ${days} days` : 'All time',
            results: formattedResponse,
        }, { status: 200 });

    } catch (error: any) {
        console.error('Search API Error:', error);
        return NextResponse.json({
            msg: "Server Error in fetching design information",
            error: error.message,
        }, { status: 500 });
    }
}
