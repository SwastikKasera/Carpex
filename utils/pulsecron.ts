import PulseCron from "@pulsecron/pulse";
import connectDB from "@/db/connection";
import { EmailTemplate } from "@/db/schema/EmailTemplate";
import emailVariableReplace from "./emailVariableReplace";
import { Email } from "@/db/schema/EmailSchema";
import axios from "axios";
import sendEmailUsingGmail from "./sendEmailUsingGmail";
import { InvitationEmail } from "@/db/schema/InvitationEmail";
import { format } from "date-fns";
import moment from "moment";
import { GetGoogleAccessToken } from "./getGoogleAccessToken";
import { Organization } from "@/db/schema/OrganizationSchema";

const pulsecron = new PulseCron({
  db: { address: process.env.MONGODB_URI as string, collection: "jobs" }
});

pulsecron.define("start-workflow", async (job: any) => {
  const { workflowData, timestamp, pdfLink } = job.attrs.data;
  console.log("workflow started")
  const { orgId, buyerData, agentData, emailTemplateId, directAgentEmailData, pdfTemplateId, sendDirectToAgent, addAgentInCc } = workflowData;

  // console.log("DateTime WF", timestamp)
  const format = "DD-MM-YYYY HH:mm";
  const utcDate = moment(timestamp, format).utcOffset("+05:30").utc().format("YYYY-MM-DDTHH:mm:ss.SSSZ");
  console.log("agent email", directAgentEmailData);
  console.log("sendDirectToAgent", sendDirectToAgent);

  await connectDB();  
  
  if(sendDirectToAgent === true){
    // @ts-ignore
    const orgData = await Organization.findById(orgId)
    console.log("======== Sending Agent ============")
    agentData.agentEmail.map((email:any, idx:number)=>{
      pulsecron.schedule(timestamp, "send-gmail-agent", {
        to: email,
        orgId,
        pdfLink,
        workflowId: workflowData._id,
        templateBody: directAgentEmailData.body,
        templateSubject: directAgentEmailData.subject,
        agentId: agentData.agentIds[idx],
        fromName: orgData.orgName,
        orgEmailToSend: orgData.orgEmail
      })
    })
  }
  // @ts-ignore
  const template = await EmailTemplate.findOne({_id:emailTemplateId, orgId})
  console.log("template", template)
  try {
    if(addAgentInCc === true && emailTemplateId !== null){
      buyerData.map((b: any)=>{
        b.buyerEmail.map(async (bm: any)=>{
          
          pulsecron.schedule(timestamp, "send-gmail", {
            to: bm,
            orgId,
            pdfLink,
            workflowId: workflowData._id,
            emailTemplateId,
            templateBody: template.body,
            templateSubject: template.subject,
            buyerId: b.buyerId,
          })
        })
        b.agentEmail.map(async (am:any)=>{
          pulsecron.schedule(timestamp, "send-gmail", {
            to: am,
            orgId,
            pdfLink,
            workflowId: workflowData._id,
            emailTemplateId,
            templateBody: template.body,
            templateSubject: template.subject,
            buyerId: b.buyerId,
          })
        })
      })
    }
  } catch (error: any) {
    console.error(`Error starting workflow: ${error.message}`);
  }
});

pulsecron.define("send-gmail-agent", async (job: any, done: any) => {
  const { to, orgId, workflowId, pdfLink, templateBody, templateSubject, agentId, orgEmailToSend, myCompanyName } = job.attrs.data;
  await connectDB();
  console.log("to agent", to)
  // return
  const email = new Email({
    to,
    from: "",
    subject: "",
    html: "",
    orgId,
    pdflink: pdfLink,
    agentId,
    workflowId,
    emailSent: false
  });
  
  try {
    await email.save()
  } catch (error: any) {
    console.error(`Error saving email: ${error.message}`);
    return
  }

  const emailId = email._id.toString();
  // console.log("emailId", emailId)

  // @ts-ignore
  await Email.findByIdAndUpdate({_id:emailId},{
    from: orgEmailToSend, 
    subject: templateSubject,
    html: templateBody,
    emailSent: true
  })
  const googleCred = await GetGoogleAccessToken(orgId)
  
  try {
    const addedTrackingInBody = `${templateBody} 
    <p><br></p>
    <p>Please find the attachment of designs here: 
      <a href="${process.env.NEXT_PUBLIC_URL}/api/track/pdf-opened?link=${encodeURIComponent(pdfLink)}&emailId=${emailId}">
        View Designs
      </a>
    </p>
    <img src="${process.env.NEXT_PUBLIC_URL}/api/track/email-seen?emailId=${emailId}" alt="tracking_img" style="display: none;"/>`;
    try {
      await sendEmailUsingGmail({to, subject:templateSubject, html:addedTrackingInBody, refreshToken: googleCred?.refresh_token!, accessToken: googleCred?.access_token!, fromName:myCompanyName})
    } catch(error) {
      console.log("error in sending gmial")
    }
    console.log("gmail agent send", to)

  } catch (error: any) {
    console.error(`Error sending email: ${error.message}`);
    return done(error);
  }

  done()
}, {
  concurrency: 2
});

pulsecron.define("send-gmail", async (job: any, done: any) => {
  const { to, cc, orgId, pdfLink, workflowId, emailTemplateId, templateBody, templateSubject, buyerId } = job.attrs.data;
  await connectDB();
  console.log("to", to)
  // return
  // agentId ke liye variable replace func bana lena baad me
  const email = new Email({
    to,
    from: "",
    cc,
    subject: "",
    html: "",
    orgId,
    buyerId,
    pdflink: pdfLink,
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

  const emailId = email._id.toString();
  console.log("emailId", emailId)
  const { replacedSubject, replacedBody, orgEmailToSend, myCompanyName } = await emailVariableReplace({templateBody, buyerId, orgId, templateSubject});
  // @ts-ignore
  await Email.findByIdAndUpdate({_id:emailId},{
    from: orgEmailToSend,
    subject: replacedSubject,
    html: replacedBody,
    emailSent: true
  })
  const googleCred = await GetGoogleAccessToken(orgId)
  
  try {
    const addedTrackingInBody = `${templateBody} 
    <p><br></p>
    <p>Please find the attachment of designs here: 
      <a href="${process.env.NEXT_PUBLIC_URL}/api/track/pdf-opened?link=${encodeURIComponent(pdfLink)}&emailId=${emailId}">
        View Designs
      </a>
    </p>
    <img src="${process.env.NEXT_PUBLIC_URL}/api/track/email-seen?emailId=${emailId}" alt="tracking_img" style="display: none;"/>`;
    try {
      await sendEmailUsingGmail({to, subject:replacedSubject, html:addedTrackingInBody, refreshToken: googleCred?.refresh_token!, accessToken: googleCred?.access_token!, cc, fromName:myCompanyName})
    } catch(error) {
      console.log("error in sending gmial")
    }
    console.log("gmail send", to)

  } catch (error: any) {
    console.error(`Error sending email: ${error.message}`);
    return done(error);
  }

  done()
}, {
  concurrency: 1,
  attempts: 3,
  backoff: {
    delay: 15000,
    type: "exponential"
  },
});


pulsecron.define("follow-up", async (job: any) => {
  const { followUpData, workflowId, orgId } = job.attrs.data;
  await connectDB();
  console.log("======= followup-started ===========", moment(Date.now()).format("YYYY-MM-DDTHH:mm:ss.SSSZ"))

  // @ts-ignore
  const emailList = await Email.find({ workflowId, orgId });
  console.log("========= email lists", emailList)
  // @ts-ignore
  const emailTemplateList = await EmailTemplate.find({ _id: { $in: followUpData.map((f: any) => f.emailTemplateId) }, orgId });
  // console.log("emailTemplateList",emailTemplateList)

  const templatesByType = emailTemplateList.reduce((acc: any, template: any) => {
    acc[template.type] = template;
    return acc;
  }, {});

  const mail_seen_template = templatesByType["mail_seen"];
  const mail_not_seen_template = templatesByType["mail_not_seen"];
  const pdf_seen_template = templatesByType["attach_opened"];
  const pdf_not_seen_template = templatesByType["attach_not_opened"];

  // console.log("======== all temp", mail_seen_template, mail_not_seen_template, pdf_seen_template, pdf_not_seen_template)
  emailList.map(async (email: any) => {
    if(email.emailSeen === true){
      if(followUpData.type === "mail_seen"){
        const {replacedBody, replacedSubject} = await emailVariableReplace({templateBody:mail_seen_template.body, buyerId:emailList.buyerId, orgId, templateSubject:mail_seen_template.subject});
        pulsecron.schedule(new Date(followUpData.timeStamp), "send-followup-email", { email, replacedBody, replacedSubject, orgId, workflowId })
      }
    }
    else if(email.emailSeen === false){
      if(followUpData.type === "mail_not_seen"){
        const {replacedBody, replacedSubject} = await emailVariableReplace({templateBody:mail_not_seen_template.body, buyerId:emailList.buyerId, orgId, templateSubject:mail_not_seen_template.subject});
        pulsecron.schedule(new Date(followUpData.timeStamp), "send-followup-email", { email, replacedBody, replacedSubject, orgId, workflowId })
      }
    } else if(email.pdfSeen === true){
      if(followUpData.type === "attach_opened"){
        const {replacedBody, replacedSubject} = await emailVariableReplace({templateBody:pdf_seen_template.body, buyerId:emailList.buyerId, orgId, templateSubject:pdf_seen_template.subject});
        pulsecron.schedule(new Date(followUpData.timeStamp), "send-followup-email", { email, replacedBody, replacedSubject, orgId, workflowId })
      }
    } else if(email.pdfSeen === false){
      if(followUpData.type === "attach_not_opened"){
        const {replacedBody, replacedSubject} = await emailVariableReplace({templateBody:pdf_not_seen_template.body, buyerId:emailList.buyerId, orgId, templateSubject:pdf_not_seen_template.subject});
        pulsecron.schedule(new Date(followUpData.timeStamp), "send-followup-email", { email, replacedBody, replacedSubject, orgId, workflowId })
      }
    }
  });
});

pulsecron.define("start-mail-not-seen-followup", async (job:any)=>{
  console.log("======= followup-started ===========", moment(Date.now()).format("YYYY-MM-DDTHH:mm:ss.SSSZ"))

  const {workflowId, orgId, followUpData} = job.attrs.data
  console.log("==== mail not seen ====", workflowId, orgId, followUpData)
  await connectDB()
  // @ts-ignore
  const emailList = await Email.find({orgId, workflowId, emailSeen:false, emailSent:true })
  // @ts-ignore
  const emailTemplate = await EmailTemplate.findOne({orgId, _id:followUpData.templateId})
  emailList.map( async (email:any)=>{
    const {replacedBody, replacedSubject} = await emailVariableReplace({templateBody:emailTemplate.body, buyerId:email.buyerId.toString(), orgId, templateSubject:emailTemplate.subject});
    pulsecron.schedule(followUpData.timeStamp, "send-followup-email", { email, replacedBody, replacedSubject, orgId, workflowId })
  })
})

pulsecron.define("start-mail-seen-followup", async (job:any)=>{
  const {workflowId, orgId, followUpData} = job.attrs.data
  console.log("==== mail seen ====", workflowId, orgId, followUpData)
  await connectDB()
  // @ts-ignore
  const emailList = await Email.find({orgId, workflowId,emailSeen:true, emailSent:true })
  // @ts-ignore
  const emailTemplate = await EmailTemplate.findOne({orgId, _id:followUpData.templateId})
  emailList.map( async (email:any)=>{
    const {replacedBody, replacedSubject} = await emailVariableReplace({templateBody:emailTemplate.body, buyerId:email.buyerId.toString(), orgId, templateSubject:emailTemplate.subject});
    pulsecron.schedule(followUpData.timeStamp, "send-followup-email", { email, replacedBody, replacedSubject, orgId, workflowId })
  })
})

pulsecron.define("start-pdf-not-seen-followup", async (job:any)=>{
  const {workflowId, orgId, followUpData} = job.attrs.data
  console.log("==== pdf not seen ====", workflowId, orgId, followUpData)

  await connectDB()
  // @ts-ignore
  const emailList = await Email.find({orgId, workflowId,emailSeen:true, emailSent:true, pdfSeen:false })
  // @ts-ignore
  const emailTemplate = await EmailTemplate.findOne({orgId, _id:followUpData.templateId})
  emailList.map( async (email:any)=>{
    const {replacedBody, replacedSubject} = await emailVariableReplace({templateBody:emailTemplate.body, buyerId:email.buyerId.toString(), orgId, templateSubject:emailTemplate.subject});
    pulsecron.schedule(followUpData.timeStamp, "send-followup-email", { email, replacedBody, replacedSubject, orgId, workflowId })
  })
})

pulsecron.define("start-pdf-seen-followup", async (job:any)=>{
  const {workflowId, orgId, followUpData} = job.attrs.data
  console.log("==== pdf seen ====", workflowId, orgId, followUpData)

  await connectDB()
  // @ts-ignore
  const emailList = await Email.find({orgId, workflowId,emailSeen:true, emailSent:true, pdfSeen:true })
  // @ts-ignore
  const emailTemplate = await EmailTemplate.findOne({orgId, _id:followUpData.templateId})
  emailList.map( async (email:any)=>{
    const {replacedBody, replacedSubject} = await emailVariableReplace({templateBody:emailTemplate.body, buyerId:email.buyerId.toString(), orgId, templateSubject:emailTemplate.subject});
    pulsecron.schedule(followUpData.timeStamp, "send-followup-email", { email, replacedBody, replacedSubject, orgId, workflowId })
  })
})

pulsecron.define("send-followup-email", async (job: any) => {
  const { email, replacedBody, replacedSubject, orgId, workflowId } = job.attrs.data;
  console.dir(email, {depth: null, colors: true})

  const buyerId = email.buyerId.toString()
  const followUpEmail = new Email({
    to:email.to,
    subject:replacedSubject,
    html:replacedBody,
    orgId,
    buyerId,
    workflowId
  })

  await followUpEmail.save()
  //@ts-ignore
  await Email.findByIdAndUpdate({_id: email._id.toString()}, {
    followUpEmailId: followUpEmail._id
  })
  const credentials = await GetGoogleAccessToken(orgId)
  //@ts-ignore
  await sendEmailUsingGmail(email.to, replacedSubject, replacedBody, credentials.refresh_token || decryptRefreshToken, credentials.access_token)
  console.log("follow up email sent", email.to)
})

pulsecron.define("send-invitation-gmail", async (job) => {
  const { to, orgId, invitationId, buyerId, templateBody, templateSubject, emailTemplateId } = job.attrs.data
  const { replacedBody, replacedSubject } = await emailVariableReplace({templateBody, buyerId, orgId, templateSubject});
  const invitationEmail = new InvitationEmail({
    to,
    emailTemplateId,
    subject: replacedSubject,
    orgId,
    buyerId,
    invitationId
  })
  await invitationEmail.save()
  const addedTrackingInBody = `${replacedBody} <img src="${process.env.NEXT_PUBLIC_URL}/api/track/invitation?invitationId=${invitationEmail._id.toString()}" alt="tracking_img" style="display: none;"/>`
  const credentials = await GetGoogleAccessToken(orgId)
  try {
    // @ts-ignore
    await sendEmailUsingGmail({to, subject:replacedSubject, html:addedTrackingInBody, refreshToken:credentials.refresh_token, accessToken:credentials.access_token})
    console.log("gmail send", to)
  } catch (error: any) {
    console.error(`Error sending email: ${error.message}`);
    return
  }
},{
  concurrency: 1,
  attempts: 3,
  backoff: {
    delay: 15000,
    type: "exponential"
  },
})

pulsecron.define("start-invitation", async (job) => {
  const { orgId, invitationEmailTemplateId, invitationList, scheduleDate, scheduleTime, timestamp } = job.attrs.data.data
  const invitationId = job.attrs.data.invitationId
  console.log("invitationId", invitationId)

  // console.log("credentials", JSON.stringify(credentials))
  // @ts-ignore
  const getEmailTemplate = await EmailTemplate.findOne({_id: invitationEmailTemplateId, orgId})
  console.log("start-invi end");
  
  invitationList.map((invi:any)=>{
    invi.buyerEmail.map((email:any)=>{
      pulsecron.schedule(timestamp, "send-invitation-gmail", {
        to: email,
        orgId,
        invitationId,
        emailTemplateId: invitationEmailTemplateId,
        templateBody: getEmailTemplate.body,
        templateSubject: getEmailTemplate.subject,
        buyerId: invi.buyerId
      })
    })
  })
})


pulsecron.define("test", async (job)=>{
  const {date} = job.attrs.data
  const currdate = Date.now()
  console.log("date is:", date, format(currdate, "dd MM yyyy HH:mm"))
})

export const initializePulseCron = async () => {
  await connectDB();
  await pulsecron.start();
  console.log("pulsecron started")
  return pulsecron;
};