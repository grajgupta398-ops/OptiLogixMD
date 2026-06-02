
"use client"

import * as React from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { User, Phone, Plus, Loader2, Calendar as CalendarIcon, Clock } from "lucide-react"
import { useFirestore, useCollection } from "@/firebase"
import { collection, addDoc, serverTimestamp, query, orderBy } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"

export default function AppointmentsPage() {
  const db = useFirestore()
  const { toast } = useToast()
  const [isAdding, setIsAdding] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  // Form State
  const [name, setName] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [date, setDate] = React.useState(new Date().toISOString().split('T')[0])
  const [time, setTime] = React.useState("10:00 AM")
  const [type, setType] = React.useState("Routine Checkup")

  const appointmentsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, 'appointments'), orderBy("date", "desc"), orderBy("time", "asc"))
  }, [db])

  const { data: appointments, loading } = useCollection(appointmentsQuery)

  const handleAddAppointment = () => {
    if (!db || !name || !phone) {
      toast({
        variant: "destructive",
        title: "Missing fields",
        description: "Please fill in Name and Phone number."
      })
      return
    }

    setIsAdding(true)
    const appointmentData = {
      name,
      phone,
      date,
      time,
      type,
      status: "Confirmed",
      createdAt: serverTimestamp()
    }

    addDoc(collection(db, 'appointments'), appointmentData)
      .then(() => {
        toast({
          title: "Appointment Added",
          description: `Scheduled for ${name} at ${time}.`,
        })
        setOpen(false)
        setName("")
        setPhone("")
      })
      .catch(async (err) => {
        const permissionError = new FirestorePermissionError({
          path: 'appointments',
          operation: 'create',
          requestResourceData: appointmentData,
        })
        errorEmitter.emit('permission-error', permissionError)
      })
      .finally(() => setIsAdding(false))
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-[#F8FAFC]">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-6 border-b bg-white">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="h-8 w-8" />
            <h2 className="text-sm font-semibold text-primary">Appointment Schedule</h2>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="rounded-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Appointment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Schedule Appointment</DialogTitle>
                <DialogDescription>
                  Enter the patient's appointment details below.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Patient Name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="time">Time</Label>
                    <Input id="time" value={time} onChange={(e) => setTime(e.target.value)} placeholder="e.g. 10:30 AM" />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="type">Type</Label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Routine Checkup">Routine Checkup</SelectItem>
                      <SelectItem value="Refraction">Refraction</SelectItem>
                      <SelectItem value="Follow-up">Follow-up</SelectItem>
                      <SelectItem value="Emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddAppointment} disabled={isAdding}>
                  {isAdding ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : "Save Appointment"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        <main className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2 border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-headline font-bold">Upcoming Appointments</CardTitle>
                <CardDescription>Manage your daily patient flow from Firestore.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
                  ) : appointments?.length ? (
                    appointments.map((apt: any) => (
                      <div key={apt.id} className="flex items-center justify-between p-4 rounded-xl border bg-white hover:border-primary/20 transition-all cursor-pointer group">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center font-bold text-primary text-sm">
                            {apt.name?.charAt(0) || "P"}
                          </div>
                          <div>
                            <p className="text-sm font-semibold group-hover:text-primary transition-colors">{apt.name}</p>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase font-medium">
                              <User className="h-3 w-3" /> {apt.type}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-8">
                          <div className="hidden sm:block text-right">
                            <p className="text-xs font-medium flex items-center gap-1 justify-end">
                              <Phone className="h-3 w-3 text-emerald-600" /> {apt.phone}
                            </p>
                            <p className="text-[10px] text-muted-foreground">{apt.date}</p>
                          </div>
                          <div className="text-right min-w-[100px]">
                            <p className="text-sm font-bold text-primary">{apt.time}</p>
                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                              apt.status === "Checked In" ? "bg-emerald-100 text-emerald-700" :
                              apt.status === "Waiting" ? "bg-orange-100 text-orange-700" :
                              "bg-blue-100 text-blue-700"
                            }`}>
                              {apt.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-20 text-muted-foreground border border-dashed rounded-xl">
                      No appointments found. Add one to get started.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm h-fit">
              <CardHeader>
                <CardTitle className="text-lg font-headline font-bold">Daily Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-4">
                  <div className="p-4 rounded-xl bg-primary text-white space-y-2">
                    <p className="text-xs opacity-80">Total Scheduled</p>
                    <p className="text-3xl font-bold">{appointments?.length || 0} Patients</p>
                  </div>
                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase text-muted-foreground">Recent Activity</p>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 text-sm">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 mt-1.5" />
                        <div>
                          <p className="font-medium text-xs">Live Sync Enabled</p>
                          <p className="text-[10px] text-muted-foreground">Data updates in real-time</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
