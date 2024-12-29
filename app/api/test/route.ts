import { NextRequest,NextResponse } from "next/server";
import connectDB from "@/db/connection";
import { z } from "zod";
import { Agents } from "@/db/schema/AgentSchema";
import { Buyers } from "@/db/schema/BuyerSchema";
import sendEmailUsingGmail from "@/utils/sendEmailUsingGmail";
import { google } from "googleapis";

const agentUpdateSchema = z.object({
    _id: z.string(),
    orgId: z.string(),
    name: z.string(),
    email: z.string().email(),
    address: z.string().optional(),
    buyerIds: z.array(z.string()),
    phone: z.string(),
    state: z.string().optional(),
    district: z.string().optional(),
});

export async function POST(req: NextRequest) {
    await connectDB();
    const body: any = await req.json();
    const agentId = body.agentId
    const orgId = body.orgId
    console.log("body",body);
    const agents = await Agents.find({_id:agentId ,orgId}).populate({path:"buyerIds"});
    return NextResponse.json({ message: "Test successful", agents }, { status: 200 });
}

export async function PUT(req: NextRequest) {
    await connectDB();
    const body: any = await req.json();
    const buyerId = body.buyerId
    const orgId = body.orgId
    const buyer = await Buyers.find({_id:buyerId ,orgId}).populate({path:"agentIds"});
    return NextResponse.json({ message: "Test successful", buyer }, { status: 200 });
}

export async function DELETE(req: NextRequest) {
    let gData = {
        to:"swastik@askleaf.in",
        from:"swastikkaserablog@gmail.com",
        msg: "heelllo from gggmamil",
        subject: "gmail subject tt",
        html: "<p>gmail html</p>",
        refreshToken: "1//0gJXjvdfMMWyVCgYIARAAGBASNwF-L9IrhGyzjZQ18ckMYniL2_1ZkL6yi2UZ82ywF3PVQzMCesyV78qetRSja-oNxnFXdkEkZIE",
    }
    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URL
      );
    oauth2Client.setCredentials({
        refresh_token: gData.refreshToken,
    });
    const { credentials } = await oauth2Client.refreshAccessToken()
    await sendEmailUsingGmail(gData.to, gData.from, gData.msg, gData.subject, gData.html, gData.refreshToken, "ya29.a0ARW5m74tcjgackFh9vhj8-rsCn98LpJAbE7spGY7lOgJnxo0ZXyvAqAlATu2Ay7Hl6Cq08dctBz5ANon2-0hMxD9UooP7Z1czwrRaNL7QHhfXcXdNStWQmDKlxRy7_cnrvy0DodZpbVNoAUhvuotiG1CTro9x6siAecuhIZ9aCgYKATcSARMSFQHGX2MiP-X13zn0AbCranvsRALvDg0175", "swastikkaserablog@gmail.com")
    return NextResponse.json({msg:"got new access token", credentials})
    
}
