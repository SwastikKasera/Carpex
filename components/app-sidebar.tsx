"use client"

import * as React from "react"
import {
  AudioWaveform,
  CalendarFold,
  ChartNetwork,
  ChartSpline,
  Command,
  GalleryVerticalEnd,
  Mail,
  Map,
  PieChart,
  Ratio,
  TextSelect,
  UserCheck,
  Users,
  Workflow,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import axios from "axios"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Progress } from "./ui/progress"
import { Card } from "./ui/card"
import { Label } from "./ui/label"
import { Skeleton } from "./ui/skeleton"
import Image from "next/image"

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Acme Inc",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: AudioWaveform,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: Command,
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "Designs",
      url: "#",
      icon: Ratio,
      items: [
        {
          title: "Create New Design",
          url: "/dashboard/designs",
        },
        {
          title: "View All Design",
          url: "/dashboard/designs/view",
        },
        {
          title: "Generate Design By AI",
          url: "/dashboard/designs/generate",
        },
        {
          title: "View All GenAI Designs",
          url: "/dashboard/designs/view-ai-designs",
        }
      ],
    },
    {
      title: "Buyers",
      url: "#",
      icon: UserCheck ,
      items: [
        {
          title: "Add New Buyer",
          url: "/dashboard/buyers",
        },
        {
          title: "View All Buyer",
          url: "/dashboard/buyers/view",
        }
      ],
    },
    {
      title: "Agents",
      url: "#",
      icon: Users,
      items: [
        {
          title: "Add New Agent",
          url: "/dashboard/agents",
        },
        {
          title: "View All Agent",
          url: "/dashboard/agents/view",
        }
      ],
    },
    {
      title: "Emails",
      url: "#",
      icon: Mail,
      items: [
        {
          title: "View Sent Emails",
          url: "/dashboard/emails/view",
        }
      ],
    },
    {
      title: "Email Templates",
      url: "#",
      icon: TextSelect,
      items: [
        {
          title: "Create New Template",
          url: "/dashboard/email-templates",
        },
        {
          title: "View All Templates",
          url: "/dashboard/email-templates/view",
        }
      ],
    },
    {
      title: "Workflow",
      url: "#",
      icon: Workflow,
      items: [
        {
          title: "Create New Workflow",
          url: "/dashboard/workflow",
        },
        {
          title: "Show All Workflow",
          url: "/dashboard/workflow/view",
        }
      ],
    },
    {
      title: "Invitation",
      url: "#",
      icon: CalendarFold,
      items: [
        {
          title: "Create New Invitation",
          url: "/dashboard/invitation",
        },
        {
          title: "View All Invitation",
          url: "/dashboard/invitation/view",
        },
        {
          title: "Show All Sent Invitation",
          url: "/dashboard/invitation/emails",
        }
      ],
    },
    {
      title: "Reports",
      url: "#",
      icon: ChartNetwork,
      items: [
        {
          title: "Search by Buyers",
          url: "/dashboard/reports/search-by-buyer",
        },
        {
          title: "Search By Design",
          url: "/dashboard/reports/search-by-design",
        }
      ],
    },
  ],
  projects: [
    {
      name: "Reports",
      url: "#",
      icon: ChartSpline,
    },
    {
      name: "All Design Samples",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const fetchOrg = async ()=>{
    const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null
    const resp = await axios.get(`${process.env.NEXT_PUBLIC_URL}/api/storage`, {
      params: {orgId}
    })
    if(resp.status === 200){
      localStorage.setItem("planType", resp.data.orgData.planType)
      return resp.data.orgData
    }
  }
  const useStorageData = () => {
    const queryClient = useQueryClient();
  
    // Check if cached data exists
    const cachedData = queryClient.getQueryData(['storage']);
  
    return useQuery({
      queryKey: ['storage'],
      queryFn: fetchOrg,
      initialData: cachedData, // Use cached data if available
      staleTime: 30 * 60 * 1000, // Keep data fresh for 1 hour
    });
  };
  const {data:storageData, isLoading, isError}:{data:any, isLoading:boolean, isError:boolean} = useStorageData()

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        {/* <TeamSwitcher teams={data.teams} /> */}
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        {isLoading ? <Skeleton className="h-[100px] rounded-xl" /> : 
        <Card className="p-3 bg-chart-2/20">
        <div className="space-y-4">
          <p>Storage {Number((storageData.usedStorage / storageData.totalStorage) * 100).toFixed(2)}% Used</p>
          <Progress value={Number((storageData.usedStorage / storageData.totalStorage) * 100)} className="h-2 w-full" />
          <div className="flex justify-between text-sm text-muted-foreground">
            <Label>{(storageData.usedStorage / (1000**3)).toFixed(2)} GB used</Label>
            <Label>{(storageData.totalStorage / (1000**3)).toFixed(2)} GB total</Label>
          </div>
        </div>
        </Card>
        }
        {isLoading ? <Skeleton className="h-[48px] rounded-xl" /> : <NavUser user={{name:storageData.orgName, email:storageData.orgEmail, avatar:data.user.avatar}} />}
      </SidebarFooter>
    </Sidebar>
  )
}
