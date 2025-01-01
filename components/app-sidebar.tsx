"use client"

import * as React from "react"
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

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
      icon: SquareTerminal,
      items: [
        {
          title: "Create New Design",
          url: "#",
        },
        {
          title: "View All Design",
          url: "#",
        }
      ],
    },
    {
      title: "Buyers",
      url: "#",
      icon: Bot,
      items: [
        {
          title: "Add New Buyer",
          url: "/dashboard/buyers",
        },
        {
          title: "View All Buyer",
          url: "/dashboard/buyers/all",
        }
      ],
    },
    {
      title: "Agents",
      url: "#",
      icon: BookOpen,
      items: [
        {
          title: "Add New Agent",
          url: "/dashboard/agents",
        },
        {
          title: "View All Agent",
          url: "/dashboard/agents/all",
        }
      ],
    },
    {
      title: "Emails",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "Show All Emails",
          url: "#",
        },
        {
          title: "View All Invitation",
          url: "#",
        }
      ],
    },
    {
      title: "Email Templates",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "Create New Template",
          url: "#",
        },
        {
          title: "View All Templates",
          url: "#",
        }
      ],
    },
    {
      title: "Workflow",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "Create New Workflow",
          url: "#",
        },
        {
          title: "Show All Workflow",
          url: "#",
        }
      ],
    },
    {
      title: "Invitation",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "Create New Invitation",
          url: "#",
        },
        {
          title: "View All Invitation",
          url: "#",
        }
      ],
    },
  ],
  projects: [
    {
      name: "Reports",
      url: "#",
      icon: Frame,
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
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
