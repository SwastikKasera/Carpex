"use client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import ShowHideInput from "@/components/ui/show-hide-input"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { Loader } from "lucide-react"

function ResetPasswordForm() {
  const token = useSearchParams().get("resettoken")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    if (password !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Please make sure both passwords are the same.",
        variant: "destructive",
      })
      setLoading(false)
      return
    }
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/user/reset-password`, { password, token })

      if (res.status === 200) {
        toast({
          title: "Password reset successfully",
          description: "You can now login with your new password.",
        })
      }
    } catch (error: any) {
      toast({
        title: "Error resetting password",
        description: error?.response?.data?.msg || error.message || "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-center text-2xl font-bold">Reset Password</CardTitle>
          <CardDescription className="text-center">
            Enter your email address and we&apos;ll send you a link to reset your password
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <ShowHideInput value={password} onChange={(e) => setPassword(e.target.value)} id="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmpassword">Confirm Password</Label>
              <ShowHideInput
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                id="confirmpassword"
              />
            </div>
            <Button onClick={handleSubmit} className="w-full" type="submit">
              {loading && <Loader className="animate animate-spin" />} Reset Password
            </Button>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center">
          <div className="text-sm text-gray-500">
            Remember your password?{" "}
            <Link href="/login" className="font-medium text-white hover:underline">
              Back to login
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <Loader className="animate-spin" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  )
}
