
"use client"

import * as React from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Filter, Phone, History, Eye, Download, Loader2, Fingerprint } from "lucide-react"
import { useFirestore } from "@/firebase"
import { collection, query, where, getDocs, orderBy, limit } from "firebase/firestore"

export default function PatientArchive() {
  const db = useFirestore()
  const [searchQuery, setSearchQuery] = React.useState("")
  const [isSearching, setIsSearching] = React.useState(false)
  const [patients, setPatients] = React.useState<any[]>([])

  const handleSearch = async () => {
    if (!db) return
    setIsSearching(true)
    try {
      const patientsRef = collection(db, 'patients')
      let q;
      
      const searchVal = searchQuery.trim()
      if (searchVal) {
        // Search by Patient ID, Mobile or Name
        if (searchVal.startsWith('AGEC-')) {
          q = query(patientsRef, where("patientDisplayId", "==", searchVal))
        } else if (/^\d+$/.test(searchVal)) {
          q = query(patientsRef, where("mobile", "==", searchVal))
        } else {
          // Fallback to name match (client-side)
          q = query(patientsRef, limit(50))
        }

        const snapshot = await getDocs(q)
        let filtered = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        
        if (!searchVal.startsWith('AGEC-') && !/^\d+$/.test(searchVal)) {
          filtered = filtered.filter((p: any) => p.name?.toLowerCase().includes(searchVal.toLowerCase()))
        }
        setPatients(filtered)
      } else {
        const snapshot = await getDocs(query(patientsRef, orderBy("updatedAt", "desc"), limit(20)))
        setPatients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
      }
    } catch (error) {
      console.error("Search failed:", error)
    } finally {
      setIsSearching(false)
    }
  }

  React.useEffect(() => {
    handleSearch()
  }, [db])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-[#F8FAFC]">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-6 border-b bg-white">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="h-8 w-8" />
            <h2 className="text-sm font-semibold text-primary">Patient Archive</h2>
          </div>
        </header>

        <main className="p-6 space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search ID, Name or Mobile..." 
                  className="pl-10 h-11 rounded-xl shadow-sm border-none bg-white" 
                />
            </div>
            <div className="flex gap-2 w-full md:w-auto">
                <Button variant="outline" className="rounded-xl flex-1 md:flex-none">
                    <Filter className="h-4 w-4 mr-2" /> Filter
                </Button>
                <Button onClick={handleSearch} disabled={isSearching} className="rounded-xl flex-1 md:flex-none">
                    {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search Archive"}
                </Button>
            </div>
          </div>

          <Card className="border-none shadow-sm">
            <CardHeader className="pb-0">
                <CardTitle className="text-lg font-headline font-bold">Historical Records</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto pt-4">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b text-left text-muted-foreground font-medium uppercase text-[10px] tracking-widest">
                                <th className="pb-3 px-2">Patient ID</th>
                                <th className="pb-3 px-2">Patient</th>
                                <th className="pb-3 px-2">Last Visit</th>
                                <th className="pb-3 px-2">Contact</th>
                                <th className="pb-3 px-2 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {patients.length > 0 ? patients.map((p, i) => (
                                <tr key={p.id} className="group hover:bg-slate-50/80 transition-all">
                                    <td className="py-4 px-2">
                                      <div className="flex items-center gap-2">
                                        <Fingerprint className="h-3 w-3 text-muted-foreground" />
                                        <span className="font-mono text-xs font-bold text-primary">{p.patientDisplayId || "N/A"}</span>
                                      </div>
                                    </td>
                                    <td className="py-4 px-2">
                                        <div className="font-semibold text-primary">{p.name}</div>
                                        <div className="text-[10px] text-muted-foreground uppercase">{p.ageSex}</div>
                                    </td>
                                    <td className="py-4 px-2 text-muted-foreground">{p.lastVisit}</td>
                                    <td className="py-4 px-2">
                                        <div className="flex items-center gap-1.5 font-medium">
                                            <Phone className="h-3 w-3 text-emerald-600" />
                                            {p.mobile}
                                        </div>
                                    </td>
                                    <td className="py-4 px-2 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                                                <History className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                                                <Download className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                              <tr>
                                <td colSpan={5} className="py-10 text-center text-muted-foreground">
                                  No records found. Try a different search.
                                </td>
                              </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
