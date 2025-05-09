"use client"

import { useState } from "react"
import axios from "axios"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { Loader } from "lucide-react"

export default function Page() {
  const [email, setEmail] = useState("")
  const [orgCode, setOrgCode] = useState("")
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    
    try {
      setLoading(true)
      const response = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/user/forgot-password`, {
        email,
        orgCode
      })
      toast({
        title: "Success",
        description: "Password reset link sent to your email. Check Spam folders too",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.response?.data?.msg || "Something went wrong.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background-50 py-12 px-4 ">
      <div className="mx-auto w-full max-w-md space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50">
            Forgot your password?
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
            Enter the email address associated with your account and we'll send you a link to reset your password.
          </p>
        </div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <Label htmlFor="OrgCode" >
              Organisation Code
            </Label>
            <Input
              id="OrgCode"
              name="OrgCode"
              type="text"
              required
              placeholder="Org Code"
              value={orgCode}
              onChange={(e) => setOrgCode(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="email" >
              Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            {loading && <Loader className="animate animate-spin"/>} Reset password
          </Button>
        </form>
        <div className="flex justify-center">
          <Link
            href="/login"
            className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50"
            prefetch={false}
          >
            Back to login
          </Link>
        </div>
      </div>
    </div>
  )
}
