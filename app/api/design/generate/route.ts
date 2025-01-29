import axios from "axios"
import { NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { randomUUID } from "crypto"
import { uploadFileToCloudinary } from "@/utils/uploadToCloudinary"
import connectDB from "@/db/connection"
import { GenCarpetDesigns } from "@/db/schema/GenCarpetDesign"
import { Organization } from "@/db/schema/OrganizationSchema"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
// const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" })
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const image = formData.get("image") as File
  const orgId = formData.get("orgId")

  try {
    await connectDB()
    // @ts-ignore
    const orgData = await Organization.findById(orgId)
    if (orgData.credits <= 0) {
      return NextResponse.json(
        {
          msg: "All credits have been used.",
        },
        { status: 300 }
      )
    }
    const bufferImage = await image.arrayBuffer()
    const basePrompt = `I have provided you an carpet design. Give me only prompt in single para contain all details to generate image on FLUX .1 model. Just give me pure prompt of length of min 30 words, no other text should be there`
    const result = await model.generateContent([
      {
        inlineData: {
          data: Buffer.from(bufferImage).toString("base64"),
          mimeType: "image/jpeg",
        },
      },
      `${basePrompt}`,
    ])
    const resp = result.response.text()
    const fluxResponse = await axios.post(
      "https://api.studio.nebius.ai/v1/images/generations",
      {
        width: 1024,
        height: 1024,
        num_inference_steps: 16,
        negative_prompt: "",
        seed: -1,
        response_extension: "png",
        response_format: "url",
        prompt: resp,
        model: "black-forest-labs/flux-schnell",
      },
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "*/*",
          Authorization: `Bearer ${process.env.NEBIUS_API_KEY}`,
        },
      }
    )

    const uploadDesignUrl = await uploadFileToCloudinary(fluxResponse.data.data[0].url, `${randomUUID()}`)
    const generatedData = new GenCarpetDesigns({
      url: uploadDesignUrl,
      orgId,
    })
    await generatedData.save()
    orgData.credits -= 1
    await orgData.save()
    return NextResponse.json(
      {
        msg: "Image Prompt Success",
        resp: fluxResponse.data,
        url: fluxResponse.data.data[0].url,
      },
      { status: 200 }
    )
  } catch (error: any) {
    return NextResponse.json(
      {
        msg: "Something went wrong in AI",
        error: error.message,
      },
      { status: 500 }
    )
  }
}
// export async function POST(req: NextRequest){
//     const body = await req.json() as any
//     const userPrompt = body.prompt
//     const prompt = `High-contrast ${userPrompt || "black & white"} geometric carpet design with intersecting angular shapes covering the entire surface, creating a bold, visually striking statement piece.
//     Incorporate varying shapes and sizes of the angular elements for depth and visual interest.
//     Use durable, high-quality material suitable for a living room.`
//     try {
//         const resp = await axios.post("https://api.edenai.run/v2/image/generation", {
//             providers: ["replicate"],
//             text: prompt,
//             resolution: "512x512",
//         }, {
//             headers: {
//                 'Authorization': `Bearer ${process.env.EDENAI_API}`,
//                 'Content-Type': 'application/json'
//             }
//         });
//         const url = resp.data.replicate.items[0].image_resource_url
//         return NextResponse.json({
//             msg:"Image Created Success",
//             url
//         }, {status: 200})
//     } catch (error:any) {
//         return NextResponse.json({
//             msg:"Error in creating designs",
//             error:error.message
//         }, {status:500})
//     }
// }
