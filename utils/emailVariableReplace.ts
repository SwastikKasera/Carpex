import { Buyers } from "@/db/schema/BuyerSchema";

export default async function emailVariableReplace(html: string, buyerId: string, orgId: string, subject: string) {
    // @ts-ignore
    const buyerData = await Buyers.findOne({_id: buyerId, orgId}).populate({path: "orgId"})
    console.log("buyerData in emailVarReplace func", buyerData)
    const orgEmailToSend = buyerData?.emailToSend
    const { companyName, email, country, phone, contactPerson, address } = buyerData
    const replacedHtml = html
        .replace(/{{buyer_company}}/g, companyName)
        .replace(/{{buyer_email}}/g, email)
        .replace(/{{buyer_country}}/g, country)
        .replace(/{{buyer_phone}}/g, phone)
        .replace(/{{buyer_name}}/g, contactPerson)
        .replace(/{{buyer_address}}/g, address);
    
    const replacedSubject = subject
        .replace(/{{buyer_company}}/g, companyName)
        .replace(/{{buyer_email}}/g, email)
        .replace(/{{buyer_country}}/g, country)
        .replace(/{{buyer_phone}}/g, phone)
        .replace(/{{buyer_name}}/g, contactPerson)
        .replace(/{{buyer_address}}/g, address);
    
    return { replacedHtml, replacedSubject, orgEmailToSend };
}