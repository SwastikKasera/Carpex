// import { google } from "googleapis";
// import { NextRequest, NextResponse } from "next/server";
// import { encryptGmailToken } from "@/utils/EncryptDecrypt";
// import { Gmail } from "@/db/schema/GmailSchema";
// import connectDB from "@/db/connection";
// export const dynamic = 'force-dynamic';
// export async function POST(req: NextRequest) {
//   const oauth2Client = new google.auth.OAuth2(
//     process.env.GOOGLE_CLIENT_ID,
//     process.env.GOOGLE_CLIENT_SECRET,
//     process.env.GOOGLE_REDIRECT_URL
//   );

import { NextRequest, NextResponse } from "next/server";

//   console.log("working on gmail/exchange api")
//   try {
//     const body: any = await req.json();
//     console.log("Request Body:", body);
//     const { code, orgId } = body;

//     if (!code || !orgId) {
//       return NextResponse.json(
//         { error: "Missing 'code' or 'orgId' in request body" },
//         { status: 400 }
//       );
//     }

//     console.log("Authorization Code:", code);
    
//     // Exchange code for tokens
//     const { tokens } = await oauth2Client.getToken({
//       code,
//       redirect_uri: process.env.GOOGLE_REDIRECT_URL,
//     });

//     if (!tokens.refresh_token) {
//       return NextResponse.json(
//         { error: "No refresh token received from Google" },
//         { status: 400 }
//       );
//     }

//     // Encrypt the refresh token
//     const encryptedRefreshToken = encryptGmailToken(tokens.refresh_token);

//     // Connect to database
//     await connectDB();

//     try {
//       // @ts-ignore
//       const existingGmail = await Gmail.findOne({ 
//         orgId: orgId
//       });

//       if (existingGmail) {
//         // @ts-ignore
//         await Gmail.findOneAndUpdate(
//           { orgId: orgId },
//           { refreshToken: encryptedRefreshToken },
//           { new: true }
//         );
//         console.log("Token updated successfully in MongoDB");
//       } else {
//         // Create a new entry
//         const GmailData = new Gmail({
//           refreshToken: encryptedRefreshToken,
//           orgId: orgId
//         });
//         await GmailData.save();
//         console.log("New token saved successfully in MongoDB");
//       }
//     } catch (dbError) {
//       console.error("Error saving/updating token to MongoDB:", dbError);
//       return NextResponse.json(
//         { error: "Failed to save/update token in the database" },
//         { status: 500 }
//       );
//     }

//     return NextResponse.json(
//       { 
//         msg: "Gmail connected successfully",
//       },
//       { status: 200 }
//     );
//   } catch (error: any) {
//     console.error(
//       "Error exchanging code for tokens:",
//       error.response?.data || error
//     );
//     return NextResponse.json(
//       { error: error.response?.data?.error_description || "Token exchange failed" },
//       { status: 500 }
//     );
//   }
// }

export async function POST(req: NextRequest) {
  return NextResponse.json({ msg: "Gmail exchange API is working" }, { status: 200 });
}