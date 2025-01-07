"use client"

import React, { Suspense, useState } from "react"
import dynamic from "next/dynamic"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import "react-quill/dist/quill.snow.css" // Import Quill.js styles
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, Loader } from "lucide-react"
import { useRouter } from "next/navigation"
import { Quill } from "react-quill"

const ReactQuill = dynamic(() => import("react-quill"), {
  ssr: false,
  loading: () => <p>Loading editor...</p>
});

// Import styles only on client side
const QuillWrapper = () => {
  if (typeof window !== "undefined") {
    require("react-quill/dist/quill.snow.css");
  }
  return null;
};

// Custom font sizes
const Size = Quill.import("attributors/style/size");
Size.whitelist = [
  "8px", "10px", "12px", "14px", "16px", "18px", "20px", "24px", 
  "28px", "32px", "36px", "40px", "48px", "60px",
];
Quill.register(Size, true);

// Quill modules configuration
const quillModules = {
  toolbar: [
    [{ font: [] }, { size: Size.whitelist }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ script: "sub" }, { script: "super" }],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ align: [] }],
    ["link", "image"],
    ["clean"],
  ],
};

function EmailTemplate() {
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    body: "",
    type: "",
    orgId: "6748b23a924072f609f97197",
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
        orgId: "6748b23a924072f609f97197",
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
              <SelectItem value="invitation">Invitation</SelectItem>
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
          {typeof window !== "undefined" && (
            <ReactQuill
              theme="snow"
              value={formData.body}
              onChange={handleBodyChange}
              placeholder="Write your email content here..."
              modules={quillModules}
            />
          )}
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
const QuillLoading = () => (
    <div className="flex items-center justify-center h-screen">
      <Loader className="w-5 h-5 animate-spin" />
    </div>
);

export default function Page(){
  return (
    <>
    <Suspense fallback={<QuillLoading />}>
      <EmailTemplate/>
    </Suspense>
    </>
  )
}
