import connectDB from '@/db/connection';
import { Gmail } from '@/db/schema/GmailSchema';
import { google } from 'googleapis';
import { NextResponse } from 'next/server';

export async function GET(){
  await connectDB()
  // @ts-ignore
  const gmail = await Gmail.findOne({orgId:"6748b23a924072f609f97197"})
  return NextResponse.json({
    gmail,
    msg:"gmail fetched"
  })
}

export async function POST() {
  try {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URL
    );

    const scopes = [
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile'
    ];

    const authorizationUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      include_granted_scopes: true,
      scope: scopes
    });

    return NextResponse.json({ 
      authURL: authorizationUrl, 
      status: 'success' 
    });
  } catch (error) {
    return NextResponse.json({ 
      error: 'Failed to generate auth URL',
      status: 'error'
    }, { status: 500 });
  }
}