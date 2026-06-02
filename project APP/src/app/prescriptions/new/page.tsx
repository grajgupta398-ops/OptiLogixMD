
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { ClinicalPad } from "@/components/prescription/clinical-pad"

export default function NewPrescription() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-[#F8FAFC]">
        <header className="flex h-16 shrink-0 items-center gap-2 px-6 border-b bg-white no-print">
          <SidebarTrigger className="h-8 w-8" />
          <h2 className="text-sm font-semibold text-primary">New Examination</h2>
        </header>

        <main className="min-h-screen bg-slate-50/50">
          <ClinicalPad />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
