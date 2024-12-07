import PulseCron from "@pulsecron/pulse";
import connectDB from "@/db/connection";
import { EmailTemplate } from "@/db/schema/EmailTemplate";
import { Resend } from "resend";
import emailVariableReplace from "./emailVariableReplace";

const pulsecron = new PulseCron({
  db: { address: process.env.MONGODB_URI as string, collection: "jobs" }
});

const resend = new Resend(process.env.RESEND_API_KEY as string);

pulsecron.define("start-workflow", async (job: any) => {
  const { workflowData } = job.attrs.data;
  const { orgId, buyerData, scheduleDate, scheduleTime, emailTemplateId } = workflowData;
  const dateTime = new Date(`${scheduleDate}T${scheduleTime}`)
  await connectDB();

  // @ts-ignore
  const template = await EmailTemplate.findOne({_id:emailTemplateId, orgId})
  
  try {
    buyerData.map((b: any)=>{
      b.buyerEmail.map(async (bm: any)=>{
        const {replacedSubject, replacedHtml, orgEmailToSend} = await emailVariableReplace(template.body, b.buyerId, orgId, template.subject)
        pulsecron.schedule(dateTime, "send-email", {
          from: orgEmailToSend,
          to: bm,
          cc: b.agentEmail,
          subject: replacedSubject,
          html: replacedHtml
        })
      })
    })
  } catch (error: any) {
    console.error(`Error starting workflow: ${error.message}`);
  }
});

pulsecron.define("send-email", async (job: any) => {
  const { to, from, cc, subject, html } = job.attrs.data;

  try {
      const { data, error } = await resend.emails.send({
        from,
        to,
        cc,
        subject,
        html
      });
      console.log("email send")
    
  } catch (error: any) {
    console.error(`Error sending email: ${error.message}`);
  }
});

export const initializePulseCron = async () => {
  await connectDB();
  await pulsecron.start();
  console.log("pulsecron started")
  return pulsecron;
};
