"use client"
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { Loader, Send } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function Page () {
    const [prompt, setPrompt] = useState("")
    const [loading, setLoading] = useState(false)
    const [images, setImages] = useState<string[]>([])
    const {toast} = useToast()
    const handleSubmit = async ()=>{
        try {
            setLoading(true)
            const resp = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/design/generate`, {prompt})
            if(resp.status === 200){
                setImages((prev:any) => [
                    ...prev,
                    resp.data.url
                ]);
            }
        } catch (error) {
            toast({
                title:"Error",
                description:"Something went wrong while creating design",
                variant: "destructive"
            })
        } finally {
            setLoading(false)
        }
    }
    return (
        <>
        <div className="relative flex flex-col justify-end items-center">
            <div className="flex items-center gap-2 p-4 w-full max-w-xl">
                <Input
                    onChange={(e:any)=> setPrompt(e.target.value)}
                    type="text" 
                    placeholder="Type colors to get best designs" 
                    className="flex-grow"
                    aria-label="Prompt input"
                />
                <Button onClick={handleSubmit} aria-label="Send">
                    {loading ? <><Loader className="animate animate-spin"/> Generating.. </> : "Generate"}
                </Button>
            </div>
            <div className="grid md:grid-cols-3 grid-cols-1 gap-4 p-4">
                {
                    images.map((img:any, idx:number)=>(
                        <>
                        <div key={idx} className="col-span-1">
                            <Image className="rounded-xl" src={img} alt={`ai_img_${idx}`} width={512} height={512}/>
                        </div>
                        </>
                    ))
                }
                {loading && 
                <div className="col-span-1">
                    <Skeleton className="w-[300px] h-[300px]" />
                </div>}
            </div>
        </div>
        </>
    )
}