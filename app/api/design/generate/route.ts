import axios from "axios"
import { NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { randomUUID } from "crypto"
import { uploadFileToCloudinary } from "@/utils/uploadToCloudinary"
import connectDB from "@/db/connection"
import { GenCarpetDesigns } from "@/db/schema/GenCarpetDesign"
import { Organization } from "@/db/schema/OrganizationSchema"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-001" })
// const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const image = formData.get("image") as File
  const orgId = formData.get("orgId")

  try {
    let resp;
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
    try {
      const bufferImage = await image.arrayBuffer()
      const basePrompt = `I have provided you an carpet design. Give me only prompt in single para contain all details to generate carpet image on a living or drawing room on FLUX .1 model. Understand the carpet pattern either its traditional or modern, based on that give me prompt. Just give me pure prompt of length of min 50 words, no other text should be there. Try to make it as much descriptive as possible.`
      const result = await model.generateContent([
        {
          inlineData: {
            data: Buffer.from(bufferImage).toString("base64"),
            mimeType: "image/jpeg",
          },
        },
        `${basePrompt}`,
      ])
      resp = result.response.text().trim()
      console.log("resp", resp)

    } catch (error) {
      console.log("////= error in gemini api ////=", error)
      return NextResponse.json({
        msg:"Error in gemini api",
        error
      }, {status:502})
    }
    let fluxResponse
    try {
      fluxResponse = await axios.post("https://api.studio.nebius.ai/v1/images/generations", {
        model: "black-forest-labs/flux-dev",
        response_format: "url",
        response_extension: "png",
        width: 1024,
        height: 1024,
        num_inference_steps: 50,
        negative_prompt: "",
        seed: -1,
        prompt: resp,
      }, {
        headers:{
          Authorization: `Bearer ${process.env.NEBIUS_API_KEY}`
        },
        timeout: 20000
      })
    } catch (error) {
      return NextResponse.json({
        msg:"Error in image generation...",
        error
      },{status:503})
    }

    console.log("YAY! Image Generated")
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
        url: uploadDesignUrl,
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
