
"use client"

import * as React from "react"
import { useFirestore } from "@/firebase"
import { Badge } from "@/components/ui/badge"
import { Database, Wifi, WifiOff } from "lucide-react"

export function FirestoreStatus() {
  const db = useFirestore()
  const [isConnected, setIsConnected] = React.useState(false)

  React.useEffect(() => {
    if (db) {
      setIsConnected(true)
    }
  }, [db])

  return (
    <Badge 
      variant={isConnected ? "secondary" : "destructive"} 
      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
        isConnected ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200" : ""
      }`}
    >
      {isConnected ? (
        <>
          <Wifi className="h-3 w-3" />
          <span>Cloud Sync: Active</span>
        </>
      ) : (
        <>
          <WifiOff className="h-3 w-3" />
          <span>Cloud Sync: Offline</span>
        </>
      )}
    </Badge>
  )
}
