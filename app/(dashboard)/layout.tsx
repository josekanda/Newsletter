import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { Toaster } from 'sonner'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <main className="flex flex-1 flex-col">
          <div className="flex items-center border-b px-4 py-2">
            <SidebarTrigger />
          </div>
          <div className="flex-1">
            {children}
          </div>
        </main>
      </div>
      <Toaster richColors />
    </SidebarProvider>
  )
}
