import { google } from 'googleapis';

async function sendEmailUsingGmailAPI(to: string, subject: string, html: string, refreshToken: string, accessToken: string, userEmail: string) {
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

    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

    const email = [
      `From: ${userEmail}`,
      `To: ${to}`,
      `Subject: ${subject}`,
      'Content-Type: text/html; charset=UTF-8',
      '',
      html,
    ].join('\n');

    const encodedEmail = Buffer.from(email).toString('base64url');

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