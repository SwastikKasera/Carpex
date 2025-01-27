import { Buyers } from "@/db/schema/BuyerSchema";

interface VarProps {
    templateBody:string;
    buyerId:string;
    templateSubject:string;
    pdfLink?:string;
    orgId:string;
    
}

export default async function emailVariableReplace({templateBody, buyerId, orgId, templateSubject, pdfLink}: VarProps) {
    // @ts-ignore
    const buyerData = await Buyers.findOne({_id: buyerId, orgId}).populate({path: "orgId"})
    console.log("buyerData", buyerData)
    const orgEmailToSend = buyerData?.emailToSend
    const myCompanyName = buyerData.orgId.orgName
    console.log("company name", myCompanyName)
    const { companyName, email, country, phone, contactPerson, address } = buyerData
    const replacedBody = templateBody
        .replace(/{{buyer_company}}/g, companyName)
        .replace(/{{buyer_email}}/g, email)
        .replace(/{{buyer_country}}/g, country)
        .replace(/{{buyer_phone}}/g, phone)
        .replace(/{{buyer_name}}/g, contactPerson)
        .replace(/{{buyer_address}}/g, address)
        .replace(/{{pdf_link}}/g, pdfLink || "");
    
    const replacedSubject = templateSubject
        .replace(/{{buyer_company}}/g, companyName)
        .replace(/{{buyer_email}}/g, email)
        .replace(/{{buyer_country}}/g, country)
        .replace(/{{buyer_phone}}/g, phone)
        .replace(/{{buyer_name}}/g, contactPerson)
        .replace(/{{buyer_address}}/g, address);
        
    return { replacedBody, replacedSubject, orgEmailToSend, myCompanyName };
}