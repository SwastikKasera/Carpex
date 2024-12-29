import { google } from "googleapis";
import nodemailer from "nodemailer"

export default async function sendEmailUsingGmail(to:string, from:string, msg:string, subject:string, html:string, refreshToken:string, accessToken:string, userEmail:string){
    try {
        const oAuth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_REDIRECT_URL
        );
        oAuth2Client.setCredentials({refresh_token: refreshToken})

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                type: 'OAuth2',
                user: userEmail,
                clientId: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                refreshToken: refreshToken,
                accessToken: accessToken,
            },
        });
        const mailOptions = {
            from: `Your Name <${userEmail}>`,
            to: 'swastik@askleaf.in',
            subject: 'Test Email with Gmail API',
            text: 'Hello from Gmail API using Nodemailer!',
            html: '<h1>Hello from Gmail API using Nodemailer!</h1>',
        };
        const result = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', result);
    } catch (error) {
        console.error('Error sending email:', error);
    }
}