"use client"

import React, { useState } from "react"
import dynamic from "next/dynamic"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import ReactQuill from "react-quill"
import "react-quill/dist/quill.snow.css" // Import Quill.js styles
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { Quill } from "react-quill"

// Custom font sizes
const Size = Quill.import("attributors/style/size")
Size.whitelist = [
  "8px", "10px", "12px", "14px", "16px", "18px", "20px", "24px", "28px", "32px", "36px", "40px", "48px", "60px",
]
Quill.register(Size, true)

// Custom font size dropdown items
const fontSizeOptions = [
  { label: "8px", value: "8px" },
  { label: "10px", value: "10px" },
  { label: "12px", value: "12px" },
  { label: "14px", value: "14px" },
  { label: "16px", value: "16px" },
  { label: "18px", value: "18px" },
  { label: "20px", value: "20px" },
  { label: "24px", value: "24px" },
  { label: "28px", value: "28px" },
  { label: "32px", value: "32px" },
  { label: "36px", value: "36px" },
  { label: "40px", value: "40px" },
  { label: "48px", value: "48px" },
  { label: "60px", value: "60px" },
]

// Quill toolbar options with custom font size dropdown
const quillModules = {
  toolbar: [
    [{ font: [] }, { size: Size.whitelist }], // Font styles and sizes
    ["bold", "italic", "underline", "strike"], // Text formatting
    [{ color: [] }, { background: [] }], // Text color and highlight
    [{ script: "sub" }, { script: "super" }], // Subscript / superscript
    [{ list: "ordered" }, { list: "bullet" }], // Lists
    [{ align: [] }], // Alignment
    ["link", "image"], // Links and images
    ["clean"], // Remove formatting
  ],
}

export default function Page() {
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    body: "",
    type: "",
    orgId: "YOUR_ORG_ID", // Replace with dynamic value if needed
  })

  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const router = useRouter()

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

  const handleSubmit = async () => {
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
        orgId: "YOUR_ORG_ID",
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
              <SelectItem value="mail_seen">Mail Seen</SelectItem>
              <SelectItem value="mail_not_seen">Mail Not Seen</SelectItem>
              <SelectItem value="attach_opened">Attachment Opened</SelectItem>
              <SelectItem value="attach_not_opened">Attachment Not Opened</SelectItem>
              <SelectItem value="conversational">Conversational</SelectItem>
              <SelectItem value="promotional">Promotional</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card className="p-4">
          <h2 className="mb-2 text-lg font-medium">Available Variables</h2>
          <p className="mt-2 text-sm text-gray-600">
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
            placeholder="Enter email subject"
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

        <div className="flex justify-end">
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Save Template"}
          </Button>
        </div>
      </div>
    </div>
  )
}
