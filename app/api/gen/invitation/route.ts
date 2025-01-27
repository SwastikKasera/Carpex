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
    const finalPrompt = `${prompt} Please write nice invitation email as the instructions provided for CARPET MANUFACTURING company, you can using only following 6 variables: {{buyer_company}}, {{buyer_email}}, {{buyer_country}}, {{buyer_phone}}, {{buyer_name}}, and {{buyer_address}}. Ensure these variables are included with their real values.
    Do not include any code blocks, comments, or additional text outside this format, as the response will be parsed using JSON.parse().
    You are strictly required to return the response in valid JSON format as follows:
    { "subject": "", "body": "" }`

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
            msg: "Server Error in generating template",
            error: error.message
        }, {status: 500})
    }
    
}