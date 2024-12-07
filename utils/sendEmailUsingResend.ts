import { Resend } from "resend";

export const sendEmailUsingResend = async (to: string, from: string, subject: string, html: string) => {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const data = await resend.emails.send({
        from: from,
        to: to,
        subject: subject,
        html: html,
    });
}