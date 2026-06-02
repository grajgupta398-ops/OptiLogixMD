
"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Calendar, Clock, TrendingUp } from "lucide-react"

const stats = [
  { title: "Total Patients", value: "1,284", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
  { title: "Today's Appts", value: "18", icon: Calendar, color: "text-emerald-600", bg: "bg-emerald-50" },
  { title: "Pending Reviews", value: "4", icon: Clock, color: "text-orange-600", bg: "bg-orange-50" },
  { title: "Patient Growth", value: "+12%", icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
]

export function ClinicStats() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="border-none shadow-sm hover:shadow-md transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{stat.title}</p>
                <p className="text-2xl font-headline font-bold">{stat.value}</p>
              </div>
              <div className={`h-12 w-12 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
