"use client"

import * as React from "react"
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Calendar, 
  Settings, 
  Search,
  PlusCircle,
  Clock
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar"
import Link from "next/link"
import { usePathname } from "next/navigation"

const navItems = [
  { title: "Dashboard", icon: LayoutDashboard, href: "/" },
  { title: "New Prescription", icon: PlusCircle, href: "/prescriptions/new" },
  { title: "Patient Archive", icon: Users, href: "/patients" },
  { title: "Appointments", icon: Calendar, href: "/appointments" },
  { title: "Follow-ups", icon: Clock, href: "/follow-ups" },
  { title: "Advanced Search", icon: Search, href: "/search" },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar variant="inset">
      <SidebarHeader className="border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white font-headline font-bold text-lg">
            O
          </div>
          <div>
            <h1 className="font-headline font-bold text-sm tracking-tight text-primary">OptiLogix MD</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Clinic Management</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-6 text-xs font-semibold text-muted-foreground uppercase tracking-widest py-4">Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title} className="px-4">
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className="h-10 px-3 hover:bg-accent transition-all"
                  >
                    <Link href={item.href} className="flex items-center gap-3">
                      <item.icon className="h-4 w-4" />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3 px-2">
          <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold">
            AG
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-semibold truncate">Akash Kumar Gupta</p>
            <p className="text-[10px] text-muted-foreground truncate">Optometrist</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
