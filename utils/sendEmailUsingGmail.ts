import { google } from 'googleapis';

interface EmailParams {
  to: string;
  subject: string;
  html: string;
  refreshToken: string;
  accessToken: string;
  cc?: string;
  fromName?: string;
}

async function sendEmailUsingGmailAPI({ to, subject, html, refreshToken, accessToken, cc, fromName }: EmailParams) {
  try {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URL
    );

    oauth2Client.setCredentials({
      refresh_token: refreshToken,
      access_token: accessToken,
    });

    // console.log("html", html)
    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

    let email;
    if(cc){
      email = [
        `To: ${to}`,
        `From: ${fromName || "Carpex"} <me>`,
        `Cc: ${cc}`,
        `Subject: ${subject}`,
        'Content-Type: text/html; charset=UTF-8',
        '',
        html,
      ]
    } else {
      email = [
        `To: ${to}`,
        `From: ${fromName || "Carpex"} <me>`,
        `Subject: ${subject}`,
        'Content-Type: text/html; charset=UTF-8',
        '',
        html,
      ]
    }
    
    const emailJ = email.join('\r\n').trim();
    const encodedEmail = Buffer.from(emailJ).toString('base64');

    const res = await gmail.users.messages.send({
      userId: 'me', // 'me' refers to the authenticated user
      requestBody: {
        raw: encodedEmail,
      },
    });

    console.log('Email sent successfully:', res.data);
  } catch (error) {
    console.error('Error sending email:', error);
  }
}

export default sendEmailUsingGmailAPI;