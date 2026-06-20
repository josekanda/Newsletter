'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Newspaper, Mail, Users, Tag,
  History, Link2, Settings
} from 'lucide-react'
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter
} from '@/components/ui/sidebar'

const navItems = [
  { label: 'Vue d\'ensemble', href: '/', icon: LayoutDashboard },
  { label: 'Articles', href: '/articles', icon: Newspaper },
  { label: 'Newsletters', href: '/newsletters', icon: Mail },
  { label: 'Contacts', href: '/contacts', icon: Users },
  { label: 'Tags', href: '/tags', icon: Tag },
  { label: 'Logs d\'envoi', href: '/email-logs', icon: History },
  { label: 'Sources URL', href: '/urls', icon: Link2 },
  { label: 'Automation', href: '/automation', icon: Settings },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <span className="font-semibold text-lg">AI Newsletter</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map(item => {
                const Icon = item.icon
                const isActive = pathname === item.href ||
                  (item.href !== '/' && pathname.startsWith(item.href))
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={isActive}
                      render={
                        <Link href={item.href} className="flex items-center gap-2">
                          <Icon className="size-4" />
                          <span>{item.label}</span>
                        </Link>
                      }
                    />
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 text-xs text-muted-foreground">
        MVP · AI Newsletter
      </SidebarFooter>
    </Sidebar>
  )
}
