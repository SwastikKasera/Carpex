import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { z } from "zod"
import axios from "axios"
import { InfoIcon, Loader } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip"
import { useRouter } from "next/navigation"

export function SignupForm({ className, ...props }: React.ComponentProps<"div">) {
  const { toast } = useToast()
  const [pageLoading, setPageLoading] = useState(false)
  const [formData, setFormData] = useState({
    orgName: "",
    orgEmail: "",
    orgPassword: "",
    confirmPassword: "",
    orgCode: "",
    orgWebsite: "",
    orgPhone: "",
  })

  const formDataZod = z
  .object({
    orgName: z.string().min(1, { message: "Name is required" }),
    orgEmail: z.string().email({ message: "Invalid email address" }),
    orgCode: z.string().regex(/^[A-Z]{5}$/, "Only letters are allowed"),
    orgPassword: z
      .string()
      .min(8, { message: "Password must be at least 8 characters long" })
      .max(20, { message: "Password cannot exceed 20 characters" })
      .regex(/[A-Z]/, { message: "Password must have at least 1 uppercase letter" })
      .regex(/[!@#$%^&*(),.?":{}|<>]/, { message: "Password must have at least 1 symbol" }),
    confirmPassword: z.string(),
    orgWebsite: z
      .string()
      .url({ message: "Invalid URL" })
      .startsWith("https://", { message: "Must provide a secure URL" }),
    orgPhone: z
      .string()
      .regex(/^\d+$/, { message: "Phone number must contain only numbers" })
      .length(10, { message: "Phone number must be exactly 10 digits" }),
  })
  .refine((data) => data.orgPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === "orgCode" ? value.toUpperCase() : value,
    }))
  }
  const router = useRouter()
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error, data:zodFormData } = formDataZod.safeParse(formData)
    if(error){
        const errorMessages = error.errors.map((err:any) => err.message).join(". \n");
        toast({
            title: "Error",
            description: errorMessages, // Show only error messages
            variant: "destructive",
        });
        return;
    }
    try {
        setPageLoading(true)
        const resp = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/user/signup`, {data: zodFormData})
        if(resp.status === 200){
            localStorage.setItem("orgId", resp.data.orgid)
            toast({
                title:"Success",
                description:"Successfully created organization account"
            })
            router.push("/gmail")
        }
    } catch (error) {
        toast({
            title:"Error",
            description:"Something went wrong while submitting.",
            variant:"destructive"
        })
    } finally {
        setPageLoading(false)
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardContent className="p-8">
          <form className="grid gap-6">
            <div className="flex flex-col items-center text-center">
              <h1 className="text-3xl font-bold">Signup</h1>
              <p className="text-muted-foreground">Create your account to get started</p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="orgName">Organization Name</Label>
                <Input
                  id="orgName"
                  name="orgName"
                  type="text"
                  placeholder="Organization Name"
                  value={formData.orgName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Organization Email</Label>
                <Input
                  id="email"
                  name="orgEmail"
                  type="email"
                  placeholder="m@example.com"
                  value={formData.orgEmail}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password" className="flex justify-start items-center gap-2">
                    Password
                    <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger>
                            <InfoIcon size={16}/>
                        </TooltipTrigger>
                        <TooltipContent>
                            Password must have atleast 8 characters, 1 capital letter and 1 special character 
                        </TooltipContent>
                    </Tooltip>
                    </TooltipProvider>
                </Label>
                <Input
                  id="password"
                  name="orgPassword"
                  type="password"
                  placeholder="Enter your password"
                  value={formData.orgPassword}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  name="orgPhone"
                  type="text"
                  placeholder="+91 9876543210"
                  value={formData.orgPhone}
                  onChange={handleChange}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  name="orgWebsite"
                  type="url"
                  placeholder="https://yourcompany.com"
                  value={formData.orgWebsite}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="companyCode">Company Code</Label>
                <Input
                  id="companyCode"
                  name="orgCode"
                  type="text"
                  placeholder="Enter your company code"
                  value={formData.orgCode}
                  onChange={handleChange}
                  maxLength={5}
                  minLength={5}
                  required
                />
              </div>
              <Button type="button" onClick={handleSubmit} className="mt-5 w-full">
              {pageLoading ? <><Loader className="animate animate-spin"/> <p>Creating...</p></> : "Create Account"}
              </Button>
            </div>
            <div className="text-center text-sm">
              Already have an account?{" "}
              <Link href="/login" className="underline underline-offset-4">
                Login
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
      <div className="text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
        By signing up, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
      </div>
    </div>
  )
}
