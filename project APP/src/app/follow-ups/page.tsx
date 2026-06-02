
"use client"

import * as React from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Clock, MessageSquare, Phone, Search, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useFirestore, useCollection } from "@/firebase"
import { collection, query, orderBy, limit } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"

export default function FollowUpsPage() {
  const db = useFirestore()
  const [searchTerm, setSearchTerm] = React.useState("")

  const followUpsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, 'followups'), limit(50))
  }, [db])

  const { data, loading } = useCollection(followUpsQuery)

  const filteredFollowUps = React.useMemo(() => {
    if (!data) return []
    if (!searchTerm) return data
    return data.filter((item: any) => 
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.phone?.includes(searchTerm)
    )
  }, [data, searchTerm])

  const handleWhatsApp = (patient: any) => {
    const text = `Namaste ${patient.name}, this is a reminder from DR AKASH GUPTA EYE CLINIC. Your follow-up visit for ${patient.reason || 'eye checkup'} is due ${patient.due || 'soon'}. Please visit us at your earliest convenience. Contact: 7004357273.`
    const cleanPhone = (patient.phone || "").replace(/\D/g, '')
    const url = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-[#F8FAFC]">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-6 border-b bg-white">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="h-8 w-8" />
            <h2 className="text-sm font-semibold text-primary">Patient Follow-ups</h2>
          </div>
        </header>

        <main className="p-6 space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search follow-ups..." 
                  className="pl-10 h-11 rounded-xl border-none bg-white shadow-sm" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {loading ? (
              <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
            ) : filteredFollowUps.length ? (
              filteredFollowUps.map((patient: any) => (
                <Card key={patient.id} className="border-none shadow-sm hover:shadow-md transition-all">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center">
                          <Clock className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-primary">{patient.name}</h3>
                          <p className="text-xs text-muted-foreground">Last Visit: {patient.lastVisit || 'N/A'} • Reason: {patient.reason || 'Routine'}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-xs font-bold text-orange-600 uppercase tracking-wider">Due {patient.due || 'Soon'}</p>
                          <p className="text-[10px] text-muted-foreground font-medium">{patient.phone}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="rounded-full h-9 px-4">
                            <Phone className="h-3 w-3 mr-2" />
                            Call
                          </Button>
                          <Button 
                            onClick={() => handleWhatsApp(patient)}
                            size="sm" 
                            className="rounded-full h-9 px-4 bg-[#25D366] hover:bg-[#128C7E] border-none"
                          >
                            <MessageSquare className="h-3 w-3 mr-2" />
                            WhatsApp
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-20 text-muted-foreground border border-dashed rounded-xl bg-white">
                No active follow-up alerts found.
              </div>
            )}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
