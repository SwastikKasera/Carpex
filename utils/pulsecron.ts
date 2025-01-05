import PulseCron from "@pulsecron/pulse";
import connectDB from "@/db/connection";
import { EmailTemplate } from "@/db/schema/EmailTemplate";
import { Resend } from "resend";
import emailVariableReplace from "./emailVariableReplace";
import { Email } from "@/db/schema/EmailSchema";
import axios from "axios";
import { google } from "googleapis";
import { Gmail } from "@/db/schema/GmailSchema";
import { decryptGmailToken } from "./EncryptDecrypt";
import sendEmailUsingGmail from "./sendEmailUsingGmail";
import { InvitationEmail } from "@/db/schema/InvitationEmail";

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
  console.log("designData in cron");
  console.dir(designData,{ depth: null, colors: true });
  // @ts-ignore
  const template = await EmailTemplate.findOne({_id:emailTemplateId, orgId})
  try {
    const pdfRes = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/pdf`, {designData, pdfTemplateId, orgId})
    const pdfLink = pdfRes.data.link
    console.log("pdfLink", pdfLink)
  } catch (error) {
    // @ts-ignore
    console.log("Error generating pdf", error.message)
  }
  // @ts-ignore
  const userGmailData = await Gmail.findOne({orgId});
  console.log("userGmailData", userGmailData)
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
  console.log("credentials", JSON.stringify(credentials))
  if(sendDirectToAgent === true){
    buyerData.map((b: any)=> {
      b.agentEmail.map(async (am: any)=> {
        pulsecron.schedule(dateTime, "send-gmail", {
          to: am,
          orgId,
          workflowId: workflowData._id,
          emailTemplateId,
          templateBody: template.body,
          templateSubject: template.subject,
          agentId: b.agentId,
          accessToken: credentials.access_token,
          refreshToken: decryptRefreshToken
        })
      })
    })
  }
  try {
    if(addAgentInCc === true){
      buyerData.map((b: any)=>{
        b.buyerEmail.map(async (bm: any)=>{
          
          pulsecron.schedule(dateTime, "send-gmail", {
            to: bm,
            cc: b.agentEmail,
            orgId,
            workflowId: workflowData._id,
            emailTemplateId,
            templateBody: template.body,
            templateSubject: template.subject,
            buyerId: b.buyerId,
            accessToken: credentials.access_token,
            refreshToken: decryptRefreshToken
          })
        })
      })
    } else {
      buyerData.map((b: any)=>{
        b.buyerEmail.map(async (bm: any)=>{
          pulsecron.schedule(dateTime, "send-gmail", {
            to: bm,
            orgId,
            workflowId: workflowData._id,
            emailTemplateId,
            templateBody: template.body,
            templateSubject: template.subject,
            buyerId: b.buyerId,
            accessToken: credentials.access_token,
            refreshToken: decryptRefreshToken
          })
        })
        b.agentEmail.map(async (am: any)=>{
          pulsecron.schedule(dateTime, "send-gmail", {
            to: am,
            orgId,
            workflowId: workflowData._id,
            emailTemplateId,
            templateBody: template.body,
            templateSubject: template.subject,
            agentId: b.agentId,
            accessToken: credentials.access_token,
            refreshToken: decryptRefreshToken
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
  
  const { replacedSubject, replacedBody, orgEmailToSend } = await emailVariableReplace(templateBody, buyerId, orgId, templateSubject);
  email.from = orgEmailToSend;
  email.subject = replacedSubject;
  email.html = replacedBody;
  email.emailSent = true;
  await email.save();

  try {
      const { data, error } = await resend.emails.send({
        // from: "Carpex <obeetee@askleaf.in>" || orgEmailToSend,
        from: "Carpex <obeetee@askleaf.in>",
        to,
        cc,
        subject: replacedSubject,
        html: replacedBody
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

pulsecron.define("send-gmail", async (job: any, done: any) => {
  const { to, cc, orgId, workflowId, emailTemplateId, templateBody, templateSubject, buyerId, agentId, refreshToken, accessToken  } = job.attrs.data;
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
  
  const { replacedSubject, replacedBody, orgEmailToSend } = await emailVariableReplace(templateBody, buyerId, orgId, templateSubject);
  // @ts-ignore
  const updateEmail = await Email.findByIdAndUpdate({_id:emailId},{
    from: orgEmailToSend,
    subject: replacedSubject,
    html: replacedBody,
    emailSent: true
  })

  try {
    await sendEmailUsingGmail(to, replacedSubject, replacedBody, refreshToken, accessToken)
    console.log("gmail send", to)

  } catch (error: any) {
    console.error(`Error sending email: ${error.message}`);
    return done(error);
  }

  done()
}, {
  concurrency: 2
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

pulsecron.define("send-invitation-gmail", async (job) => {
  const { to, orgId, refreshToken, accessToken, invitationId, buyerId, templateBody, templateSubject, emailTemplateId } = job.attrs.data
  const { replacedBody, replacedSubject } = await emailVariableReplace(templateBody, buyerId, orgId, templateSubject);
  const invitationEmail = new InvitationEmail({
    to,
    emailTemplateId,
    subject: replacedSubject,
    orgId,
    buyerId,
    invitationId
  })
  await invitationEmail.save()
  const addedTrackingInBody = `${replacedBody} <img src="${process.env.NEXT_PUBLIC_URL}/api/track/invitation?invitationId=${invitationEmail._id.toString()}" alt="tracking_img" />`
  try {
    await sendEmailUsingGmail(to, replacedSubject, addedTrackingInBody, refreshToken, accessToken)
    console.log("gmail send", to)
  } catch (error: any) {
    console.error(`Error sending email: ${error.message}`);
    return
  }
})

pulsecron.define("start-invitation", async (job) => {
  const { orgId, invitationEmailTemplateId, invitationList, scheduleDate, scheduleTime } = job.attrs.data.data
  const invitationId = job.attrs.data.invitationId
  console.log("invitationId", invitationId)
  const dateTime = new Date(`${scheduleDate}T${scheduleTime}`)
  // @ts-ignore
  const userGmailData = await Gmail.findOne({orgId});
  // console.log("userGmailData", userGmailData)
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
  // console.log("credentials", JSON.stringify(credentials))
  // @ts-ignore
  const getEmailTemplate = await EmailTemplate.findOne({_id: invitationEmailTemplateId, orgId})
  invitationList.map((invi:any)=>{
    invi.buyerEmail.map((email:any)=>{
      pulsecron.schedule(dateTime, "send-invitation-gmail", {
        to: email,
        orgId,
        invitationId,
        emailTemplateId: invitationEmailTemplateId,
        templateBody: getEmailTemplate.body,
        templateSubject: getEmailTemplate.subject,
        buyerId: invi.buyerId,
        accessToken: credentials.access_token,
        refreshToken: decryptRefreshToken
      })
    })
  })
})

export const initializePulseCron = async () => {
  await connectDB();
  await pulsecron.start();
  console.log("pulsecron started")
  return pulsecron;
};