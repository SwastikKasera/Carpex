import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

export async function POST (req: NextRequest){
    const body = await req.json() as any
    const { prompt } = body
    if(!prompt){
        return NextResponse.json({
            msg: "No prompt provided"
        }, {status: 400})
    }
    const finalPrompt = `${prompt} Please write professional email. There are 6 variables: {{buyer_company}}, {{buyer_email}}, {{buyer_country}}, {{buyer_phone}}, {{buyer_name}}, and {{buyer_address}} which you can use if you found it suitable.
    Do not include any code blocks, comments, or additional text outside this format, as the response will be parsed using JSON.parse().
    You are strictly required to return the response in valid JSON format as follows:
    { "subject": "", "body": "" }. Make sure that body will be in html without "html" and "body" tag`

    try {
        const result = await model.generateContent(finalPrompt);
        const resp = result.response.text()
        // console.log("result", resp)
        const filteredResult = resp
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();
        const json = await JSON.parse(filteredResult)
        // console.log("json", json)

        return NextResponse.json({
            msg: "Template generated",
            json
        }, {status: 200})
    } catch (error:any) {
        return NextResponse.json({
            msg: "Error in generating template",
            error: error.message
        }, {status: 500})
    }
    
}