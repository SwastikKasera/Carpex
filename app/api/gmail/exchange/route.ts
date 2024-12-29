import { google } from "googleapis";
import { NextRequest, NextResponse } from "next/server";
import { encryptGmailToken } from "@/utils/EncryptDecrypt";
import { Gmail } from "@/db/schema/GmailSchema";
import connectDB from "@/db/connection";

export async function POST(req: NextRequest) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URL
  );

  try {
    const body: any = await req.json();
    console.log("Request Body:", body);

    const { code, orgId } = body;

    if (!code || !orgId) {
      return NextResponse.json(
        { error: "Missing 'code' or 'orgId' in request body" },
        { status: 400 }
      );
    }

    console.log("Authorization Code:", code);

    // Exchange code for tokens
    const { tokens } = await oauth2Client.getToken({
      code,
      redirect_uri: process.env.GOOGLE_REDIRECT_URL,
    });

    console.log("Tokens received:", tokens);

    // Save the refresh token to the database
    try {
      const encryptedRefreshToken = encryptGmailToken(tokens.refresh_token || "");
      await connectDB()
      const GmailData = new Gmail({
        refreshToken: encryptedRefreshToken,
        orgId,
      });

      await GmailData.save();
      console.log("Token saved successfully in MongoDB");
    } catch (dbError) {
      console.error("Error saving token to MongoDB:", dbError);
      return NextResponse.json(
        { error: "Failed to save token to the database" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { msg: "Gmail connected successfully", tokens },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error exchanging code for tokens:", error.response?.data || error);
    return NextResponse.json(
      { error: error.response?.data?.error_description || "Token exchange failed" },
      { status: 500 }
    );
  }
}
