
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Filter, History, Eye, User } from "lucide-react"

export default function AdvancedSearchPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-[#F8FAFC]">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-6 border-b bg-white">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="h-8 w-8" />
            <h2 className="text-sm font-semibold text-primary">Advanced Patient Search</h2>
          </div>
        </header>

        <main className="p-6 space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-headline font-bold">Search Parameters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">Patient Name</label>
                  <Input placeholder="Search name..." className="h-10" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">Phone Number</label>
                  <Input placeholder="91XXXXXXXX" className="h-10" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">Date Range</label>
                  <Input type="date" className="h-10" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">Lens Type</label>
                  <Input placeholder="e.g. Progressive" className="h-10" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">Clinical Metric (e.g. IOP)</label>
                  <Input placeholder="e.g. > 18" className="h-10" />
                </div>
                <div className="flex items-end">
                  <Button className="w-full h-10 rounded-lg">
                    <Search className="h-4 w-4 mr-2" />
                    Perform Search
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Search Results</h3>
            <div className="text-center py-20 bg-white rounded-xl border border-dashed flex flex-col items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                <User className="h-6 w-6" />
              </div>
              <p className="text-sm text-muted-foreground">Enter search parameters above to find patient records.</p>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
