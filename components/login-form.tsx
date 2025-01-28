"use client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useState } from "react"
import axios from "axios"
import { useToast } from "@/hooks/use-toast"
import { Loader } from "lucide-react"
import { useRouter } from "next/navigation"

export function LoginForm({ className, ...props }: React.ComponentPropsWithoutRef<"form">) {
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    orgCode: "",
  })
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setLoginData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }
  const router = useRouter()
  const handleLogin = async () => {
    try {
      setLoading(true)
      const resp = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/user/login`, loginData)
      if (resp.status === 200) {
        toast({
          title: "Login Success",
        })
        localStorage.setItem("orgId", resp.data.orgId)
        router.push("/dashboard")
      }
    } catch (error: any) {
      if (error.status === 400) {
        toast({
          title: "Plan Expired",
          description: "Your Plan has expired, Contact Us to continue",
          variant: "destructive",
        })
      } else if (error.status === 401) {
        toast({
          title: "Whoops",
          description: "Admin has blocked your account. Contact Us!",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Error",
          description: "Something went wrong while login",
          variant: "destructive",
        })
      }
    } finally {
      setLoading(false)
    }
  }
  return (
    <form className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Login to your account</h1>
        <p className="text-balance text-sm text-muted-foreground">Enter your email below to login to your account</p>
      </div>
      <div className="grid gap-6">
        <div className="grid gap-2">
          <Label htmlFor="orgCode">Organization Code</Label>
          <Input onChange={handleChange} id="orgCode" name="orgCode" type="orgCode" placeholder="XXXXXX" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input onChange={handleChange} id="email" name="email" type="email" placeholder="m@example.com" required />
        </div>
        <div className="grid gap-2">
          <div className="flex items-center">
            <Label htmlFor="password">Password</Label>
            <Link href="/" className="ml-auto text-sm underline-offset-4 hover:underline">
              Forgot your password?
            </Link>
          </div>
          <Input onChange={handleChange} id="password" name="password" type="password" required />
        </div>
        <Button type="button" onClick={handleLogin} className="w-full">
          {loading ? (
            <>
              <Loader className="animate animate-spin" /> <span>Logging in</span>
            </>
          ) : (
            "Login"
          )}
        </Button>
      </div>
      <div className="text-center text-sm">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="underline underline-offset-4">
          Sign up
        </Link>
      </div>
    </form>
  )
}
