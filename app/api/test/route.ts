import { NextRequest,NextResponse } from "next/server";
import connectDB from "@/db/connection";
import { z } from "zod";
import { Agents } from "@/db/schema/AgentSchema";
import { Buyers } from "@/db/schema/BuyerSchema";
import sendEmailUsingGmail from "@/utils/sendEmailUsingGmail";
import { google } from "googleapis";
import { Gmail } from "@/db/schema/GmailSchema";
import { decryptGmailToken } from "@/utils/EncryptDecrypt";
import mongoose from "mongoose";
import { Design } from "@/db/schema/DesignSchema";
import { Email } from "@/db/schema/EmailSchema";
import { initializePulseCron } from "@/utils/pulsecron";
import { addMinutes, format } from "date-fns";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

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
    // @ts-ignore
    const agents = await Agents.find({_id:agentId ,orgId}).populate({path:"buyerIds"});
    return NextResponse.json({ msg: "Test successful", agents }, { status: 200 });
}

export async function PUT(req: NextRequest) {
    await connectDB();
    const body: any = await req.json();
    const buyerId = body.buyerId
    const orgId = body.orgId
    // @ts-ignore
    const buyer = await Buyers.find({_id:buyerId ,orgId}).populate({path:"agentIds"});
    return NextResponse.json({ msg: "Test successful", buyer }, { status: 200 });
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
    await connectDB()
    // @ts-ignore
    const getRefreshTOken = await Gmail.findOne({orgId:"67573e50dbd95e6af230f8c6"})
    const decrypt = decryptGmailToken(getRefreshTOken.refreshToken)
    console.log("decrypt", decrypt)
    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URL
      );
    oauth2Client.setCredentials({
        refresh_token: decrypt,
    });
    const { credentials } = await oauth2Client.refreshAccessToken()
    // await sendEmailUsingGmail(gData.to, gData.subject, gData.html, decrypt, credentials.access_token, "swastikkaserablog@gmail.com")
    return NextResponse.json({msg:"got new access token", decrypt, credentials})
    
}


export async function PATCH(){
    const designData = [
        {
          "designId": "6771931d1831fbc5f79af87f",
          "designPrice": 2.98,
          "designPriceCurrency": "USD",
          "designUnit": "meter square"
        },{
          "designId":"6771940f1831fbc5f79af883",
          "designPrice":1.66,
          "designPriceCurrency":"USD",
          "designUnit":"meter square"
        }
      ]
    const pdfTemplateId = "1"
    const orgId = "6748b23a924072f609f97197"

    const onlyDesignIdArray = designData.map((d:any) => new mongoose.Types.ObjectId(d.designId)); // Convert to ObjectId
    console.log("onlyDesignIdArray", onlyDesignIdArray)
    //  @ts-ignore
    const fetchedDesignData = await Design.find({
      _id: { $in: onlyDesignIdArray }, // Match the `_id` field
      orgId: new mongoose.Types.ObjectId(orgId), // Match the `orgId` field
    });
    console.log("fetchedDesignData", fetchedDesignData)
    return NextResponse.json({msg:"all designed fetched", fetchedDesignData})
}

export async function GET(){

  const timeZone = 'Asia/Kolkata';
  const currentDateTimeIST = new Date();
  const formattedDate = format(currentDateTimeIST, "yyyy-MM-dd HH:mm")
  const addedDate = addMinutes(formattedDate, 2)
  const utcDate = fromZonedTime(formattedDate, timeZone)

  console.log(utcDate);
  
  // Initialize PulseCron
  const pulsecron = await initializePulseCron();

  // Schedule the job
  await pulsecron.schedule("2025-01-07T15:40:00+00:00", "test", { date: "gg" });
  return NextResponse.json({msg:"test finished"})
}