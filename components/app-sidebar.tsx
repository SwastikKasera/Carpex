"use client"

import * as React from "react"
import {
  AudioWaveform,
  CalendarFold,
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
      icon: Ratio,
      items: [
        {
          title: "Create New Design",
          url: "/dashboard/designs",
        },
        {
          title: "View All Design",
          url: "/dashboard/designs/view",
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
          title: "Show All Emails",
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
