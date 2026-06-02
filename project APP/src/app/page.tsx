
"use client"

import * as React from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { ClinicStats } from "@/components/dashboard/clinic-stats"
import { FirestoreStatus } from "@/components/dashboard/firestore-status"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Search, ChevronRight, Loader2, Fingerprint } from "lucide-react"
import Link from "next/link"
import { useFirestore, useCollection } from "@/firebase"
import { collection, query, where, limit, orderBy, getDocs } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"
import { Input } from "@/components/ui/input"

export default function Dashboard() {
  const db = useFirestore()
  const today = React.useMemo(() => new Date().toISOString().split('T')[0], [])

  const appointmentsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(
      collection(db, 'appointments'),
      where("date", "==", today),
      orderBy("time", "asc"),
      limit(5)
    )
  }, [db, today])

  const { data: appointments, loading: appointmentsLoading } = useCollection(appointmentsQuery)

  const followupsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(
      collection(db, 'followups'),
      limit(3)
    )
  }, [db])

  const { data: followups } = useCollection(followupsQuery)

  const handleWhatsAppAlert = (name: string, phone: string, due: string) => {
    const text = `Namaste ${name}, reminder from DR AKASH GUPTA EYE CLINIC. Your follow-up is due ${due}. Please visit for a checkup. Contact: 7004357273.`
    const cleanPhone = phone.replace(/\D/g, '')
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
            <div className="flex flex-col">
              <h2 className="text-sm font-semibold text-primary">Clinic Overview</h2>
              <FirestoreStatus />
            </div>
          </div>
          <div className="flex items-center gap-4">
             <Button size="sm" asChild className="rounded-full px-4">
                <Link href="/prescriptions/new">
                    <PlusCircle className="h-4 w-4 mr-2" />
                    New Patient
                </Link>
             </Button>
          </div>
        </header>

        <main className="p-6 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-headline font-bold text-primary">Welcome, Akash Kumar Gupta</h1>
            <p className="text-sm text-muted-foreground">Manage your clinic flow and patient records with ease.</p>
          </div>

          <ClinicStats />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border-none shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="space-y-1">
                        <CardTitle className="text-lg font-headline font-bold">Today's Appointments</CardTitle>
                        <CardDescription>View and manage patient status in real-time.</CardDescription>
                    </div>
                    <Button variant="ghost" size="sm" asChild className="text-xs text-primary font-semibold">
                        <Link href="/appointments">
                          View Schedule <ChevronRight className="h-3 w-3 ml-1" />
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4 pt-2">
                        {appointmentsLoading ? (
                          <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                        ) : appointments?.length ? (
                          appointments.map((apt: any) => (
                            <div key={apt.id} className="flex items-center justify-between p-3 rounded-xl border bg-white hover:border-primary/20 transition-all cursor-pointer group">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center font-bold text-primary">
                                        {apt.name?.charAt(0) || "P"}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold group-hover:text-primary transition-colors">{apt.name}</p>
                                        <p className="text-[10px] text-muted-foreground uppercase font-medium">{apt.type}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-primary">{apt.time}</p>
                                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                        apt.status === "Checked In" ? "bg-emerald-100 text-emerald-700" :
                                        apt.status === "Waiting" ? "bg-orange-100 text-orange-700" :
                                        "bg-blue-100 text-blue-700"
                                    }`}>
                                        {apt.status || "Confirmed"}
                                    </span>
                                </div>
                            </div>
                        ))
                        ) : (
                          <div className="text-center py-10 text-muted-foreground text-sm border border-dashed rounded-xl">
                            No appointments scheduled for today.
                          </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-primary text-white">
                <CardHeader>
                    <CardTitle className="text-lg font-headline font-bold">Follow-up Alerts</CardTitle>
                    <CardDescription className="text-white/60">Patients due for eye review this week.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {followups?.length ? followups.map((follow: any) => (
                        <div key={follow.id} className="p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <p className="text-sm font-bold">{follow.name}</p>
                                    <p className="text-[10px] text-white/60 italic">{follow.due}</p>
                                </div>
                                <Button 
                                  onClick={() => handleWhatsAppAlert(follow.name, follow.phone, follow.due)}
                                  variant="secondary" 
                                  size="icon" 
                                  className="h-7 w-7 rounded-full bg-[#25D366] hover:bg-[#128C7E] border-none"
                                >
                                    <svg className="h-3 w-3 text-white fill-current" viewBox="0 0 24 24">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                                    </svg>
                                </Button>
                            </div>
                        </div>
                    )) : (
                       <div className="text-center py-6 text-white/40 text-sm italic">
                        No pending follow-ups.
                      </div>
                    )}
                    <Button variant="outline" asChild className="w-full text-xs font-bold bg-white text-primary border-none shadow-lg mt-2">
                        <Link href="/follow-ups">
                          View All Follow-ups
                        </Link>
                    </Button>
                </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
