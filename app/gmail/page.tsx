"use client"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const GoogleIcon = () => (
  <svg 
    className="w-5 h-5 mr-2" 
    viewBox="0 0 24 24" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export default function Page() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const {toast} = useToast()
    const handleConnect = async ()=>{
        setLoading(true)
        try {
            const resp = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/gmail`)
            if(resp.status === 200){
                router.push(`${resp.data.authURL}`)
            }
        } catch (error:any) {
            toast({
                title:"Error",
                description: error.message
            })
        } finally {
            setLoading(false)
        }
    }
    return (
        <Card className="max-w-xl mx-auto my-8 p-6">
            <CardHeader>
                <h2 className="text-2xl font-semibold">Connect your Gmail account to send email</h2>
            </CardHeader>
            <CardContent className="space-y-4">
                <Button onClick={handleConnect} className="w-full flex items-center justify-center">
                    {loading ? <><Loader/> Connecting..</> : <><GoogleIcon /> Connect with Google </>}
                </Button>
                <p className="text-sm text-gray-500 text-center">
                    We only use your Gmail account to send emails on your behalf. 
                    We don't perform any other operation with your gmail
                </p>
            </CardContent>
        </Card>
    );
}