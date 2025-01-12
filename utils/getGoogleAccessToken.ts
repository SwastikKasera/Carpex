import { google } from "googleapis";
import { decryptGmailToken } from "./EncryptDecrypt";
import connectDB from "@/db/connection";
import { Gmail } from "@/db/schema/GmailSchema";

export async function GetGoogleAccessToken(orgId:string){
  await connectDB()
    // @ts-ignore
  const userGmailData = await Gmail.findOne({orgId});

  const decryptRefreshToken = decryptGmailToken(userGmailData.refreshToken);
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URL
  );
  oauth2Client.setCredentials({
      refresh_token: decryptRefreshToken,
  });
  const { credentials } = await oauth2Client.refreshAccessToken()
  return credentials
}