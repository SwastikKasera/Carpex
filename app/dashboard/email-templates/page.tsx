"use client"

import React, { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import "react-quill/dist/quill.snow.css"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });
import 'react-quill/dist/quill.snow.css';
import { Dialog, DialogContent, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text"
import { DialogTitle } from "@radix-ui/react-dialog"
import { useRouter } from "next/navigation"

// Quill toolbar options with custom font size dropdown
const quillModules = {
  toolbar: [
    ["bold", "italic", "underline", "strike"], // Text formatting
    [{ color: [] }, { background: [] }], // Text color and highlight
    [{ script: "sub" }, { script: "super" }], // Subscript / superscript
    [{ list: "ordered" }, { list: "bullet" }], // Lists
    [{ align: [] }], // Alignment
    ["link"], // Links and images
    [{ size: ["small", "medium", "large", "huge"] }],
    ["clean"], // Remove formatting
  ],
}

export default function Page() {
  const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    body: "<p>Hello</p><br><p>Hi</p>",
    type: "",
    orgId,
  })
  const [prompt, setPrompt] = useState("")
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const planType = typeof window !== 'undefined' ? localStorage.getItem("planType") : null;
  if (planType === "basic") {
    router.push("/dashboard/upgrade")
  }
  const variables = [
    { name: "Buyer Company", placeholder: "{{buyer_company}}" },
    { name: "Buyer Email", placeholder: "{{buyer_email}}" },
    { name: "buyer Country", placeholder: "{{buyer_country}}" },
    { name: "Buyer Phone", placeholder: "{{buyer_phone}}" },
    { name: "Buyer Name", placeholder: "{{buyer_name}}" },
    { name: "Buyer Address", placeholder: "{{buyer_address}}" },
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleTypeChange = (value: string) => {
    setFormData({
      ...formData,
      type: value,
    })
  }

  const handleBodyChange = (value: string) => {
    setFormData({
      ...formData,
      body: value,
    })
    console.log(formData.body)
  }

  useEffect(()=>{
    console.log("ormData" ,formData)
  }, [formData])
  const handleGenerate = async () => {
    try {
      const resp = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/gen/email-template`, {prompt})
      if(resp.status === 200){
        setFormData((prevData) => ({
          ...prevData,
          subject: resp.data.json.subject,
          body: resp.data.json.body,
        }));
        toast({
          title: "Success",
          description: "Email template generated successfully.",
        })
      } else {
        toast({
          title:"Error",
          description:"Fail to generate template",
          variant:"destructive"
        })
      }
    } catch (error) {
      toast({
        title:"Error",
        description:"Failed to generate template",
        variant:"destructive"
      })
    }
  }

  const handleSubmit = async () => {
    const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
    if (!formData.name || !formData.subject || !formData.body || !formData.type) {
      toast({
        title: "Validation Error",
        description: "Please fill out all required fields.",
      })
      return
    }

    try {
      setLoading(true)
      const response = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/email-template`, formData)
      toast({
        title: "Success",
        description: response.data.message || "Email template created successfully.",
      })
      setFormData({
        name: "",
        subject: "",
        body: "",
        type: "",
        orgId,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create email template. Please try again.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <div className="pb-4">
        <h1 className=" text-2xl font-bold">Create Email Templates</h1>
      </div>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <Label htmlFor="name">Template Name</Label>
          <Input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter template name"
          />
        </div>

        <div>
          <Label>Email Type</Label>
          <Select onValueChange={handleTypeChange} value={formData.type}>
            <SelectTrigger>
              <SelectValue placeholder="Select email type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="primary">Primary</SelectItem>
              <SelectItem value="mail_seen">Mail Seen</SelectItem>
              <SelectItem value="mail_not_seen">Mail Not Seen</SelectItem>
              <SelectItem value="attach_opened">Attachment Opened</SelectItem>
              <SelectItem value="attach_not_opened">Attachment Not Opened</SelectItem>
              <SelectItem value="invitation">Invitation</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card className="p-4">
          <h2 className="mb-2 text-lg font-medium">Available Variables</h2>
          <p className="mt-2 text-sm">
            Use these variables in the email body and subject. They will be replaced dynamically when sending emails.
          </p>
          <ul className="mt-2 flex items-start justify-start gap-3">
            {variables.map((variable) => (
              <Badge className="bg-zinc-50 text-black hover:bg-zinc-100" key={variable.placeholder}>
                {variable.placeholder}
              </Badge>
            ))}
          </ul>
        </Card>

        <div>
          <Label htmlFor="subject">Subject</Label>
          <Input
            id="subject"
            name="subject"
            value={formData.subject}
            onChange={handleInputChange}
            placeholder="Enter subject"
          />
        </div>

        <div>
          <Label>Email Body</Label>
          <ReactQuill
            theme="snow"
            value={formData.body}
            onChange={handleBodyChange}
            placeholder="Write your email content here..."
            modules={quillModules} // Apply custom modules here
          />
        </div>

        <div className="flex justify-start gap-2">
          <Dialog>
            <DialogTrigger>
              <AnimatedGradientText className="rounded-md h-9">✨ Generate with AI</AnimatedGradientText>
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>
                Generate Text with AI
              </DialogTitle>
              <Label>Provide instruction to generate template</Label>
              <Textarea onChange={(e:any)=> setPrompt(e.target.value)}/>
              <Button onClick={handleGenerate}>Generate</Button>
            </DialogContent>
            <DialogFooter>
            </DialogFooter>
          </Dialog>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Save Template"}
          </Button>
        </div>
      </div>
    </div>
  )
}
