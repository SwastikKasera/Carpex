"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { Loader, Send } from "lucide-react"
import Image from "next/image"
import { useState } from "react"

export default function Page() {
  const orgId = typeof window !== 'undefined' ? localStorage.getItem("orgId") : null;
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const { toast } = useToast()

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedImage(e.target.files[0])
    }
  }

  const handleSubmit = async () => {
    if (!selectedImage) {
      toast({
        title: "Error",
        description: "Please select an image before generating.",
        variant: "destructive",
      })
      return
    }

    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("image", selectedImage)
      formData.append("orgId", `${orgId}`)

      const resp = await axios.post(`${process.env.NEXT_PUBLIC_URL}/api/design/generate`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      if (resp.status === 200) {
        setImages((prev: any) => [...prev, resp.data.url])
        toast({
          title: "Success",
          description: "Design generated successfully!",
        })
      }
    } catch (error:any) {
      console.log("error", error.status)
      if(error.status === 300){
        toast({
          title: "Uh Oh!",
          description: "All credits have been used.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Error",
          description: "Something went wrong while creating the design.",
          variant: "destructive",
        })
        
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="relative flex flex-col items-center justify-end">
            {selectedImage && (
            <div className="relative w-40 h-40">
              <Image
                src={URL.createObjectURL(selectedImage)}
                alt="Selected"
                layout="fill"
                className="object-cover rounded-lg"
              />
            </div>
          )}
        <div className="flex w-full max-w-xl items-center gap-2 p-4">
          <Input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            placeholder="Type colors to get best designs"
            className="flex-grow"
            aria-label="Prompt input"
          />
          <Button onClick={handleSubmit} aria-label="Send">
            {loading ? (
              <>
                <Loader className="animate animate-spin" /> Generating..{" "}
              </>
            ) : (
              "Generate"
            )}
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-3">
          {images.map((img: any, idx: number) => (
            <>
              <div key={idx} className="col-span-1">
                <Image className="rounded-xl" src={img} alt={`ai_img_${idx}`} width={512} height={512} />
              </div>
            </>
          ))}
          {loading && (
            <div className="col-span-1">
              <Skeleton className="h-[300px] w-[300px]" />
            </div>
          )}
        </div>
      </div>
    </>
  )
}
