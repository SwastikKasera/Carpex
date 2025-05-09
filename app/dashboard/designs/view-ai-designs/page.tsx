"use client"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import { Ellipsis, Loader, RefreshCcw, TriangleAlert } from "lucide-react"
import Image from "next/image"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

const fetchAIImages = async () => {
  const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null
  const response = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/design/get-ai-images`, {
    params: {
      orgId,
    },
  })
  if (response.status === 200) {
    return response.data.images
  }
}

const ViewAIDesignsPage = () => {
    const {toast} = useToast()
    const btnClickFn = () => {
        refetch(); 
        toast({
            title: "Refreshed",
            description: "Refreshed AI Designs",
        })
        
    }
    const groupImagesByDate = (images: { id: string; url: string; createdAt: string }[]) => {
      const grouped: Record<string, { id: string; url: string; createdAt: string }[]> = {}
    
      images.forEach((image) => {
        const date = format(new Date(image.createdAt), "yyyy-MM-dd")
        if (!grouped[date]) grouped[date] = []
        grouped[date]!.push(image)
      })
    
      return grouped
    }
    
  const openInNewTab = (url: string) => {
    const newTab = window.open(url, "_blank")
    if (newTab) {
      newTab.focus()
    } else {
      console.error("Failed to open new tab")
    }
  }

  const downloadImage = async (url: string, filename: string) => {
    try {
      const response = await axios.get(url, { responseType: "blob" })
      const blob = new Blob([response.data], { type: response.headers["content-type"] })
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error("Failed to download image", error)
    }
  }
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["ai-designs"],
    queryFn: fetchAIImages,
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: 1,
  })
  const groupedImages = data ? groupImagesByDate(data) : {}
  if (isLoading)
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-5 w-5 animate-spin" />
      </div>
    )
  if (isError)
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <TriangleAlert className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">No Designs Found</h2>
        <p className="text-muted-foreground">No designs found or an error occurred.</p>
      </div>
    )

  return (
    <>
    <Button className="ml-4" onClick={() => btnClickFn()}><RefreshCcw />Refresh</Button>
    {/* <div className="grid grid-cols-4 gap-4 p-4">
      {data?.map((image: { id: string; url: string }) => (
        <>
          <div key={image.id} className="overflow-hidden relative rounded border">
          <DropdownMenu>
              <DropdownMenuTrigger className="absolute right-2 top-2">
                <button className="rounded-md bg-background p-1 shadow">
                  <Ellipsis />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem className="cursor-pointer" onClick={() => downloadImage(image.url, `prudy_carpet_design_${Date.now()}`)}>
                  Download
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Image
              onClick={() => openInNewTab(image.url)}
              src={image.url}
              alt={`AI Design ${image.id}`}
              width={500}
              height={500}
              className="h-auto w-full cursor-pointer"
            />
          </div>
        </>
      ))}
    </div> */}
    {Object.keys(groupedImages).map((date) => (
    <div key={date} className="p-4">
      <h2 className="text-xl font-bold mb-4">{format(new Date(date), "dd MMM yyyy")}</h2>
      <div className="grid grid-cols-4 gap-4">
        {groupedImages && (groupedImages[date] ?? []).map((image) => (
          <div key={image.id} className="overflow-hidden relative rounded border">
            <DropdownMenu>
              <DropdownMenuTrigger className="absolute right-2 top-2">
                <button className="rounded-md bg-background p-1 shadow">
                  <Ellipsis />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => downloadImage(image.url, `prudy_carpet_design_${Date.now()}`)}>
                  Download
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Image
              onClick={() => openInNewTab(image.url)}
              src={image.url}
              alt={`AI Design ${image.id}`}
              width={500}
              height={500}
              className="h-auto w-full cursor-pointer"
            />
          </div>
        ))}
      </div>
    </div>
  ))}
      </>
  )
}

export default ViewAIDesignsPage
