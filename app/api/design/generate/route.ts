import axios from "axios"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest){
    const body = await req.json() as any
    const userPrompt = body.prompt
    const prompt = `High-contrast ${userPrompt || "black & white"} geometric carpet design with intersecting angular shapes covering the entire surface, creating a bold, visually striking statement piece. 
    Incorporate varying shapes and sizes of the angular elements for depth and visual interest. 
    Use durable, high-quality material suitable for a living room.`
    try {
        const resp = await axios.post("https://api.edenai.run/v2/image/generation", {
            providers: ["replicate"],
            text: prompt,
            resolution: "512x512",
        }, {
            headers: {
                'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiOWE4YzM2YTQtNjA1YS00OTc5LWI4Y2UtYzZkNjhjZDczOWQzIiwidHlwZSI6ImFwaV90b2tlbiJ9._3UG3CAuwEQBkBlrEehkxljYLvwbl3myQc9ZDSNRzm8`,
                'Content-Type': 'application/json'
            }
        });
        const url = resp.data.replicate.items[0].image_resource_url
        return NextResponse.json({
            msg:"Image Created Success",
            url
        }, {status: 200})
    } catch (error:any) {
        return NextResponse.json({
            msg:"Error in creating designs",
            error:error.message
        }, {status:500})
    }
}