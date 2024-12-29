import PulseCron from "@pulsecron/pulse";
import connectDB from "@/db/connection";
import { EmailTemplate } from "@/db/schema/EmailTemplate";
import { Resend } from "resend";
import emailVariableReplace from "./emailVariableReplace";
import { Email } from "@/db/schema/EmailSchema";
import { ObjectId } from "mongodb";
import axios from "axios";

const pulsecron = new PulseCron({
  db: { address: process.env.MONGODB_URI as string, collection: "jobs" }
});

const resend = new Resend(process.env.RESEND_API_KEY as string);

pulsecron.define("start-workflow", async (job: any) => {
  const { workflowData } = job.attrs.data;
  // console.log("workflowData", workflowData)
  const { orgId, buyerData, scheduleDate, scheduleTime, emailTemplateId, designData, pdfTemplateId, designUnit, sendDirectToAgent, addAgentInCc } = workflowData;
  const dateTime = new Date(`${scheduleDate}T${scheduleTime}`)
  await connectDB();

  // @ts-ignore
  const template = await EmailTemplate.findOne({_id:emailTemplateId, orgId})
  // try {
  //   const pdfRes = await axios.post('http://localhost:3000/api/pdf', {designData, pdfTemplateId})
  //   const pdfLink = pdfRes.data.link
  // } catch (error) {
  //   console.log("Error generating pdf", error)
  // }

  if(sendDirectToAgent === true){
    buyerData.map((b: any)=> {
      b.agentEmail.map(async (am: any)=> {
        pulsecron.schedule(dateTime, "send-email", {
          to: am,
          orgId,
          workflowId: workflowData._id,
          emailTemplateId,
          templateBody: template.body,
          templateSubject: template.subject,
          agentId: b.agentId
        })
      })
    })
  }
  try {
    if(addAgentInCc === true){
      buyerData.map((b: any)=>{
        b.buyerEmail.map(async (bm: any)=>{
          
          pulsecron.schedule(dateTime, "send-email", {
            to: bm,
            cc: b.agentEmail,
            orgId,
            workflowId: workflowData._id,
            emailTemplateId,
            templateBody: template.body,
            templateSubject: template.subject,
            buyerId: b.buyerId
          })
        })
      })
    } else {
      buyerData.map((b: any)=>{
        b.buyerEmail.map(async (bm: any)=>{
          pulsecron.schedule(dateTime, "send-email", {
            to: bm,
            orgId,
            workflowId: workflowData._id,
            emailTemplateId,
            templateBody: template.body,
            templateSubject: template.subject,
            buyerId: b.buyerId
          })
        })
        b.agentEmail.map(async (am: any)=>{
          pulsecron.schedule(dateTime, "send-email", {
            to: am,
            orgId,
            workflowId: workflowData._id,
            emailTemplateId,
            templateBody: template.body,
            templateSubject: template.subject,
            agentId: b.agentId
          })
        })
      })
    }
  } catch (error: any) {
    console.error(`Error starting workflow: ${error.message}`);
  }
});

pulsecron.define("send-email", async (job: any, done: any) => {
  const { to, cc, orgId, workflowId, emailTemplateId, templateBody, templateSubject, buyerId, agentId  } = job.attrs.data;
  await connectDB();
  // agentId ke liye variable replace func bana lena baad me
  const email = new Email({
    to,
    from: "",
    cc,
    subject: "",
    html: "",
    orgId,
    workflowId,
    emailTemplateId,
    emailSent: false
  });
  
  try {
    await email.save()
  } catch (error: any) {
    console.error(`Error saving email: ${error.message}`);
    return
  }

  const emailId = email._id;
  
  const { replacedSubject, replacedHtml, orgEmailToSend } = await emailVariableReplace(templateBody, buyerId, orgId, templateSubject, emailId);
  email.from = orgEmailToSend;
  email.subject = replacedSubject;
  email.html = replacedHtml;
  email.emailSent = true;
  await email.save();

  try {
      const { data, error } = await resend.emails.send({
        // from: "Carpex <obeetee@askleaf.in>" || orgEmailToSend,
        from: "Carpex <obeetee@askleaf.in>",
        to,
        cc,
        subject: replacedSubject,
        html: replacedHtml
      });
      console.log("email send", to, "data", data, "error", error)

  } catch (error: any) {
    console.error(`Error sending email: ${error.message}`);
    return done(error);
  }

  done()
}, {
  concurrency: 2 // it is set to 2 because of resend rate limit
});


pulsecron.define("follow-up", async (job: any) => {
  const { followUpData, workflowId, orgId } = job.attrs.data;
  await connectDB();

  // @ts-ignore
  const emailList = await Email.find({ workflowId, orgId }, {subject: 0, html: 0});
  // @ts-ignore
  const emailTemplateList = await EmailTemplate.find({ _id: { $in: followUpData.map((f: any) => f.emailTemplateId) }, orgId });
  console.log("emailTemplateList",emailTemplateList)

  emailList.map(async (email: any) => {
    if(email.emailSeen === true){
      if(followUpData.type === "mail_seen"){
        pulsecron.schedule(new Date(followUpData.timeStamp), "send-followup-email", { email })
      }
    }
    else if(email.emailSeen === false){
      if(followUpData.type === "mail_not_seen"){
        pulsecron.schedule(new Date(followUpData.timeStamp), "send-followup-email", { email })
      }
    } else if(email.pdfSeen === true){
      if(followUpData.type === "attach_opened"){
        pulsecron.schedule(new Date(followUpData.timeStamp), "send-followup-email", { email })
      }
    } else if(email.pdfSeen === false){
      if(followUpData.type === "attach_not_opened"){
        pulsecron.schedule(new Date(followUpData.timeStamp), "send-followup-email", { email })
      }
    }
  });
});

pulsecron.define("send-followup-email", async (job: any) => {
  const { email } = job.attrs.data;
}, {
  concurrency: 2
})

pulsecron.define("gmail-send", async (job) => {
  const { orgId } = job.attrs.data
  
})

export const initializePulseCron = async () => {
  await connectDB();
  await pulsecron.start();
  console.log("pulsecron started")
  return pulsecron;
};