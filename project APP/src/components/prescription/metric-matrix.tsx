
"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"

interface MetricMatrixProps {
  side: "RE" | "LE"
}

export function MetricMatrix({ side }: MetricMatrixProps) {
  const sideColor = side === "RE" ? "bg-blue-50/50" : "bg-emerald-50/50"
  
  return (
    <div className={`rounded-xl border p-4 ${sideColor} transition-all duration-300 hover:shadow-md`}>
      <div className="flex items-center justify-between mb-4">
        <Badge variant={side === "RE" ? "default" : "secondary"} className="font-headline px-3 py-1">
          {side === "RE" ? "RIGHT EYE (RE)" : "LEFT EYE (LE)"}
        </Badge>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-4">
        <div className="space-y-1.5">
          <Label className="text-[10px] uppercase font-semibold text-muted-foreground">SPH</Label>
          <Input placeholder="0.00" className="h-9 font-mono" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[10px] uppercase font-semibold text-muted-foreground">CYL</Label>
          <Input placeholder="0.00" className="h-9 font-mono" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[10px] uppercase font-semibold text-muted-foreground">AXIS</Label>
          <Input placeholder="0°" className="h-9 font-mono" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[10px] uppercase font-semibold text-muted-foreground">VISION</Label>
          <Input placeholder="6/6" className="h-9 font-mono" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-[10px] uppercase font-semibold text-muted-foreground">ADD+</Label>
          <Input placeholder="+2.00" className="h-9 font-mono" />
        </div>
        <div className="flex flex-col justify-center space-y-2 pt-4">
            <div className="flex items-center space-x-2">
                <Checkbox id={`${side}-blue`} />
                <label htmlFor={`${side}-blue`} className="text-xs font-medium cursor-pointer">Blue-Cut</label>
            </div>
            <div className="flex items-center space-x-2">
                <Checkbox id={`${side}-cr39`} />
                <label htmlFor={`${side}-cr39`} className="text-xs font-medium cursor-pointer">CR39</label>
            </div>
            <div className="flex items-center space-x-2">
                <Checkbox id={`${side}-progressive`} />
                <label htmlFor={`${side}-progressive`} className="text-xs font-medium cursor-pointer">Progressive</label>
            </div>
        </div>
      </div>
    </div>
  )
}
