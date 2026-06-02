
"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { 
  Printer, 
  BrainCircuit, 
  Save, 
  MessageSquare,
  Stethoscope,
  ClipboardList,
  Loader2,
  Fingerprint
} from "lucide-react"
import { getClinicalInsight } from "@/app/actions/clinical-insight"
import { useToast } from "@/hooks/use-toast"
import { useFirestore } from "@/firebase"
import { collection, addDoc, serverTimestamp, query, where, getDocs, setDoc, doc, getDoc, runTransaction } from "firebase/firestore"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors"

const WhatsAppIcon = () => (
  <svg className="h-4 w-4 fill-current inline-block mr-1.5" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
)

export function ClinicalPad() {
  const db = useFirestore()
  const { toast } = useToast()
  const [isAnalyzing, setIsAnalyzing] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)
  const [aiInsight, setAiInsight] = React.useState<{insights: string, advice: string} | null>(null)

  // Form State
  const [patientName, setPatientName] = React.useState("")
  const [mobileNumber, setMobileNumber] = React.useState("")
  const [patientDisplayId, setPatientDisplayId] = React.useState("AGEC-NEW")
  const [ageSex, setAgeSex] = React.useState("")
  const [visitDate, setVisitDate] = React.useState(new Date().toISOString().split('T')[0])
  const [chiefComplaints, setChiefComplaints] = React.useState("")
  
  // Clinical Metrics
  const [vnOd, setVnOd] = React.useState("")
  const [vnOs, setVnOs] = React.useState("")
  const [phOd, setPhOd] = React.useState("")
  const [phOs, setPhOs] = React.useState("")
  const [nvOd, setNvOd] = React.useState("")
  const [nvOs, setNvOs] = React.useState("")
  const [retinoOd, setRetinoOd] = React.useState("")
  const [retinoOs, setRetinoOs] = React.useState("")
  const [iopOd, setIopOd] = React.useState("")
  const [iopOs, setIopOs] = React.useState("")
  
  const [advice, setAdvice] = React.useState("")
  const [meds, setMeds] = React.useState("")

  // Prescription Values
  const [reSph, setReSph] = React.useState("")
  const [reCyl, setReCyl] = React.useState("")
  const [reAxis, setReAxis] = React.useState("")
  const [reAdd, setReAdd] = React.useState("")
  const [reVision, setReVision] = React.useState("")
  const [leSph, setLeSph] = React.useState("")
  const [leCyl, setLeCyl] = React.useState("")
  const [leAxis, setLeAxis] = React.useState("")
  const [leAdd, setLeAdd] = React.useState("")
  const [leVision, setLeVision] = React.useState("")

  // Glass Type Options
  const [lensOptions, setLensOptions] = React.useState<Record<string, boolean>>({
    "blue-cut": false,
    "cr39": false,
    "progressive": false,
    "bifocal": false,
    "single-vision": false,
    "constant-wear": false,
    "only-near": false,
    "seperate-glassees": false
  })

  // Auto-fetch existing patient on mobile change
  React.useEffect(() => {
    if (mobileNumber.length === 10 && db) {
      const q = query(collection(db, 'patients'), where("mobile", "==", mobileNumber))
      getDocs(q).then(snap => {
        if (!snap.empty) {
          const data = snap.docs[0].data()
          setPatientName(data.name || "")
          setAgeSex(data.ageSex || "")
          setPatientDisplayId(data.patientDisplayId || "AGEC-????")
        } else {
          setPatientDisplayId("AGEC-NEW")
        }
      })
    }
  }, [mobileNumber, db])

  const toggleLensOption = (id: string) => {
    setLensOptions(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const handleAiAnalysis = async () => {
    setIsAnalyzing(true)
    const result = await getClinicalInsight({
      vn: `OD: ${vnOd}, OS: ${vnOs}`,
      ph: `OD: ${phOd}, OS: ${phOs}`,
      nv: `OD: ${nvOd}, OS: ${nvOs}`,
      retinoscopy: `OD: ${retinoOd}, OS: ${retinoOs}`,
      otherRelevantData: `IOP: OD: ${iopOd}, OS: ${iopOs} mm/hg. Chief Complaints: ${chiefComplaints}.`
    })
    setIsAnalyzing(false)
    
    if (result.success && result.data) {
      setAiInsight({
        insights: result.data.synthesizedInsights,
        advice: result.data.personalizedAdvice
      })
      toast({
        title: "AI Analysis Complete",
        description: "Clinical insights have been synthesized.",
      })
    } else {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: result.error || "An unexpected error occurred.",
      })
    }
  }

  const handleSaveRecord = async () => {
    if (!db) return;

    if (!patientName || !mobileNumber) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Patient name and mobile number are required.",
      })
      return
    }

    setIsSaving(true)

    try {
      const patientsRef = collection(db, 'patients')
      const q = query(patientsRef, where("mobile", "==", mobileNumber.trim()))
      const querySnapshot = await getDocs(q)
      
      let finalPatientDisplayId = patientDisplayId
      let patientDocRef

      if (!querySnapshot.empty) {
        patientDocRef = querySnapshot.docs[0].ref
        finalPatientDisplayId = querySnapshot.docs[0].data().patientDisplayId || "AGEC-????"
      } else {
        // Generate NEW sequential ID
        const counterRef = doc(db, 'metadata', 'counters')
        
        await runTransaction(db, async (transaction) => {
          const counterDoc = await transaction.get(counterRef)
          let nextSeq = 1
          if (counterDoc.exists()) {
            nextSeq = (counterDoc.data().patientSequence || 0) + 1
          }
          transaction.set(counterRef, { patientSequence: nextSeq }, { merge: true })
          finalPatientDisplayId = `AGEC-${nextSeq.toString().padStart(4, '0')}`
        })
        
        patientDocRef = doc(patientsRef)
      }

      setPatientDisplayId(finalPatientDisplayId)

      const patientData = {
        patientDisplayId: finalPatientDisplayId,
        name: patientName,
        mobile: mobileNumber.trim(),
        ageSex: ageSex,
        lastVisit: visitDate,
        updatedAt: serverTimestamp()
      }

      setDoc(patientDocRef, patientData, { merge: true })
        .catch(async (err) => {
          const permissionError = new FirestorePermissionError({
            path: patientDocRef.path,
            operation: 'write',
            requestResourceData: patientData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });

      const prescriptionData = {
        patientId: patientDocRef.id,
        patientDisplayId: finalPatientDisplayId,
        patientName,
        date: visitDate,
        chiefComplaints,
        vn: { od: vnOd, os: vnOs },
        ph: { od: phOd, os: phOs },
        nv: { od: nvOd, os: nvOs },
        retinoscopy: { od: retinoOd, os: retinoOs },
        iop: { od: iopOd, os: iopOs },
        re: { sph: reSph, cyl: reCyl, axis: reAxis, add: reAdd, vision: reVision },
        le: { sph: leSph, cyl: leCyl, axis: leAxis, add: leAdd, vision: leVision },
        advice,
        meds,
        lensOptions: Object.keys(lensOptions).filter(k => lensOptions[k]),
        createdAt: serverTimestamp()
      }

      addDoc(collection(db, 'prescriptions'), prescriptionData)
        .catch(async (err) => {
          const permissionError = new FirestorePermissionError({
            path: 'prescriptions',
            operation: 'create',
            requestResourceData: prescriptionData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });

      toast({
        title: "Record Saved Successfully",
        description: `Patient ID ${finalPatientDisplayId} (${patientName}) archived.`,
      })
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Database Error",
        description: "Operation could not be completed.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handlePrint = () => window.print()

  const handleWhatsAppShare = () => {
    if (!mobileNumber) {
      toast({
        variant: "destructive",
        title: "Phone Number Missing",
        description: "Please enter a mobile number to share.",
      })
      return
    }

    const cleanPhone = mobileNumber.replace(/\D/g, '')
    const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone

    const selectedGlasseTypes = Object.keys(lensOptions)
      .filter(k => lensOptions[k])
      .map(k => k.replace('-', ' ').toUpperCase())
      .join(', ')

    const text = `*DR AKASH GUPTA EYE CLINIC*\n` +
      `*Consultant Optometrist: Akash Kumar Gupta*\n` +
      `------------------------------------------\n` +
      `*PATIENT DETAILS*\n` +
      `ID: ${patientDisplayId}\n` +
      `Name: ${patientName || 'Valued Patient'}\n` +
      `Age/Sex: ${ageSex || 'N/A'}\n` +
      `Date: ${new Date().toLocaleDateString()}\n` +
      `------------------------------------------\n` +
      `*CLINICAL FINDINGS*\n` +
      `VN: OD: ${vnOd || '-'} | OS: ${vnOs || '-'}\n` +
      `PH: OD: ${phOd || '-'} | OS: ${phOs || '-'}\n` +
      `NV: OD: ${nvOd || '-'} | OS: ${nvOs || '-'}\n` +
      `Retino/AR: OD: ${retinoOd || '-'} | OS: ${retinoOs || '-'}\n` +
      `IOP: OD: ${iopOd || '-'} | OS: ${iopOs || '-'} mm/hg\n` +
      `------------------------------------------\n` +
      `*FINAL GLASS PRESCRIPTION*\n\n` +
      `*RIGHT EYE (RE)*\n` +
      `SPH: ${reSph || '0.00'} | CYL: ${reCyl || '0.00'} | AXIS: ${reAxis || '0'} | VISION: ${reVision || '-'}\n` +
      `*ADD+:* ${reAdd || '-'}\n\n` +
      `*LEFT EYE (LE)*\n` +
      `SPH: ${leSph || '0.00'} | CYL: ${leCyl || '0.00'} | AXIS: ${leAxis || '0'} | VISION: ${leVision || '-'}\n` +
      `*ADD+:* ${leAdd || '-'}\n` +
      `------------------------------------------\n` +
      `*GLASS TYPE ADVISED:* ${selectedGlasseTypes || 'N/A'}\n\n` +
      `*ADVICE:* ${advice || 'N/A'}\n` +
      `*MEDICATIONS:* ${meds || 'N/A'}\n` +
      `------------------------------------------\n` +
      `*Valid for 21 days only.*\n` +
      `Contact: 7004357273\n` +
      `Buxar, Gola Bazar.`;

    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  return (
    <div className="max-w-[1000px] mx-auto p-4 md:p-8 space-y-4">
      <div className="flex items-center justify-between no-print">
        <div className="flex flex-col">
          <h1 className="font-headline text-2xl font-bold text-primary">Digital Clinical Pad</h1>
          <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">ID: {patientDisplayId}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleAiAnalysis} disabled={isAnalyzing}>
            <BrainCircuit className={`h-4 w-4 mr-2 ${isAnalyzing ? 'animate-pulse text-blue-500' : ''}`} />
            {isAnalyzing ? "Analyzing..." : "GenAI Insights"}
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print A4
          </Button>
          <Button 
            variant="default" 
            size="sm" 
            onClick={handleSaveRecord}
            disabled={isSaving}
            className="bg-primary hover:bg-primary/90"
          >
            {isSaving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            {isSaving ? "Saving..." : "Save Record"}
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleWhatsAppShare}
            className="bg-[#25D366] text-white hover:bg-[#128C7E] border-none"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Share WhatsApp
          </Button>
        </div>
      </div>

      <Card className="prescription-pad bg-white border-0 shadow-2xl relative overflow-hidden transition-all">
        <div className="bg-primary text-white p-6 md:p-8 text-center relative">
          <div className="absolute top-4 left-6 text-[10px] font-bold opacity-30 select-none no-print">
            ID: {patientDisplayId}
          </div>
          <div className="space-y-2">
            <h2 className="font-headline text-3xl font-extrabold tracking-tighter uppercase">DR AKASH GUPTA EYE CLINIC</h2>
            <div className="space-y-1">
              <p className="text-base font-bold">Akash Kumar Gupta</p>
              <p className="text-[12px] font-medium text-white/80">Bachelor of Optometry (B.Optom) • Consultant Optometrist</p>
            </div>
            <div className="pt-2 flex flex-col items-center gap-0.5">
                <p className="text-[12px]">Near mahila thana, gola bazar Buxar</p>
                <div className="flex items-center justify-center gap-1.5 text-[12px] font-bold">
                    <WhatsAppIcon />
                    <span>+91 7004357273</span>
                </div>
            </div>
          </div>
        </div>

        <CardContent className="p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Patient Name</Label>
              <Input 
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Enter patient name" 
                className="h-8 border-0 border-b rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary transition-all" 
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Age / Sex</Label>
              <Input 
                value={ageSex}
                onChange={(e) => setAgeSex(e.target.value)}
                placeholder="e.g. 45 / M" 
                className="h-8 border-0 border-b rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary transition-all" 
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Mobile Number</Label>
              <Input 
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="+91" 
                className="h-8 border-0 border-b rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary transition-all" 
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Visit Date</Label>
              <Input 
                type="date" 
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="h-8 border-0 border-b rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary transition-all" 
              />
            </div>
          </div>

          <Separator className="bg-muted/30" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="font-headline text-[10px] font-bold uppercase text-primary">Chief Complaints (C/O)</Label>
                <Textarea 
                  value={chiefComplaints}
                  onChange={(e) => setChiefComplaints(e.target.value)}
                  placeholder="Describe patient symptoms..." 
                  className="min-h-[80px] text-sm border-muted bg-muted/5 focus:bg-white transition-colors" 
                />
              </div>
              <div className="space-y-2">
                <Label className="font-headline text-[10px] font-bold uppercase text-primary">Systemic History</Label>
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col gap-1 p-2 rounded-lg border bg-muted/5">
                    <span className="text-[10px] font-medium uppercase text-muted-foreground">Diabetes</span>
                    <Input className="h-7 w-full text-xs" placeholder="None" />
                  </div>
                  <div className="flex flex-col gap-1 p-2 rounded-lg border bg-muted/5">
                    <span className="text-[10px] font-medium uppercase text-muted-foreground">BP</span>
                    <Input className="h-7 w-full text-xs" placeholder="120/80" />
                  </div>
                  <div className="flex flex-col gap-1 p-2 rounded-lg border bg-muted/5">
                    <span className="text-[10px] font-medium uppercase text-muted-foreground">Thyroid</span>
                    <Input className="h-7 w-full text-xs" placeholder="Normal" />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="font-headline text-[10px] font-bold uppercase text-primary block">Clinical Metrics</Label>
              <div className="grid grid-cols-1 gap-2">
                <div className="grid grid-cols-3 gap-2 px-1 text-[8px] font-bold uppercase text-muted-foreground">
                  <div>Metric</div>
                  <div className="text-center">OD (Right)</div>
                  <div className="text-center">OS (Left)</div>
                </div>
                
                {[
                  { label: "VN", od: vnOd, os: vnOs, setOd: setVnOd, setOs: setVnOs },
                  { label: "PH", od: phOd, os: phOs, setOd: setPhOd, setOs: setPhOs },
                  { label: "NV", od: nvOd, os: nvOs, setOd: setNvOd, setOs: setNvOs },
                  { label: "Retino/AR", od: retinoOd, os: retinoOs, setOd: setRetinoOd, setOs: setRetinoOs },
                ].map((m) => (
                  <div key={m.label} className="grid grid-cols-3 gap-2 items-center">
                    <Label className="text-[10px] uppercase text-muted-foreground font-bold">{m.label}</Label>
                    <Input value={m.od} onChange={(e) => m.setOd(e.target.value)} className="h-7 text-xs font-mono text-center" />
                    <Input value={m.os} onChange={(e) => m.setOs(e.target.value)} className="h-7 text-xs font-mono text-center" />
                  </div>
                ))}

                <div className="grid grid-cols-3 gap-2 items-center">
                  <div className="flex flex-col">
                    <Label className="text-[10px] uppercase text-muted-foreground font-bold">IOP</Label>
                    <span className="text-[8px] text-muted-foreground">(mm/hg)</span>
                  </div>
                  <Input value={iopOd} onChange={(e) => setIopOd(e.target.value)} className="h-7 text-xs font-mono text-center" />
                  <Input value={iopOs} onChange={(e) => setIopOs(e.target.value)} className="h-7 text-xs font-mono text-center" />
                </div>
              </div>

              {aiInsight && (
                <div className="mt-2 p-3 rounded-lg border border-blue-200 bg-blue-50/50 space-y-2 animate-in fade-in slide-in-from-top-2 duration-500 no-print">
                  <div className="flex items-center gap-2 text-blue-700">
                    <BrainCircuit className="h-3 w-3" />
                    <span className="text-[10px] font-bold uppercase">AI Insights</span>
                  </div>
                  <p className="text-[10px] leading-relaxed italic text-blue-900">{aiInsight.insights}</p>
                </div>
              )}
            </div>
          </div>

          <Separator className="bg-muted/30" />

          <div className="space-y-4">
            <h3 className="font-headline text-[10px] font-bold uppercase text-primary">Final Glass Prescription</h3>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full text-center text-[11px]">
                <thead className="bg-muted/20">
                  <tr className="border-b">
                    <th className="py-2 px-2 font-bold uppercase text-muted-foreground">Eye</th>
                    <th className="py-2 px-2 font-bold uppercase text-muted-foreground">SPH</th>
                    <th className="py-2 px-2 font-bold uppercase text-muted-foreground">CYL</th>
                    <th className="py-2 px-2 font-bold uppercase text-muted-foreground">AXIS</th>
                    <th className="py-2 px-2 font-bold uppercase text-muted-foreground">VISION</th>
                    <th className="py-2 px-2 font-bold uppercase text-primary">ADD+</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  <tr className="bg-blue-50/10">
                    <td className="py-2 font-bold text-blue-700">RE (Right)</td>
                    <td className="p-1"><Input value={reSph} onChange={e => setReSph(e.target.value)} className="h-7 w-full font-mono text-center border-none bg-transparent" /></td>
                    <td className="p-1"><Input value={reCyl} onChange={e => setReCyl(e.target.value)} className="h-7 w-full font-mono text-center border-none bg-transparent" /></td>
                    <td className="p-1"><Input value={reAxis} onChange={e => setReAxis(e.target.value)} className="h-7 w-full font-mono text-center border-none bg-transparent" /></td>
                    <td className="p-1"><Input value={reVision} onChange={e => setReVision(e.target.value)} className="h-7 w-full font-mono text-center border-none bg-transparent" /></td>
                    <td className="p-1 bg-blue-50/20 font-bold"><Input value={reAdd} onChange={e => setReAdd(e.target.value)} className="h-7 w-full font-mono text-center border-none bg-transparent" /></td>
                  </tr>
                  <tr className="bg-emerald-50/10">
                    <td className="py-2 font-bold text-emerald-700">LE (Left)</td>
                    <td className="p-1"><Input value={leSph} onChange={e => setLeSph(e.target.value)} className="h-7 w-full font-mono text-center border-none bg-transparent" /></td>
                    <td className="p-1"><Input value={leCyl} onChange={e => setLeCyl(e.target.value)} className="h-7 w-full font-mono text-center border-none bg-transparent" /></td>
                    <td className="p-1"><Input value={leAxis} onChange={e => setLeAxis(e.target.value)} className="h-7 w-full font-mono text-center border-none bg-transparent" /></td>
                    <td className="p-1"><Input value={leVision} onChange={e => setLeVision(e.target.value)} className="h-7 w-full font-mono text-center border-none bg-transparent" /></td>
                    <td className="p-1 bg-emerald-50/20 font-bold"><Input value={leAdd} onChange={e => setLeAdd(e.target.value)} className="h-7 w-full font-mono text-center border-none bg-transparent" /></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border space-y-2">
              <Label className="text-[9px] uppercase font-bold text-muted-foreground block">Glass type advised</Label>
              <div className="flex flex-wrap gap-4 items-center">
                {Object.keys(lensOptions).map(id => (
                  <div key={id} className="flex items-center space-x-1.5">
                    <Checkbox 
                      id={id} 
                      checked={lensOptions[id]}
                      onCheckedChange={() => toggleLensOption(id)}
                    />
                    <label htmlFor={id} className="text-[10px] font-semibold cursor-pointer capitalize">
                      {id.replace('-', ' ')}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <Separator className="bg-muted/30" />

          <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-3 w-3 text-primary" />
                <Label className="font-headline text-[10px] font-bold uppercase text-primary">Refractive Error, Diagnosis & Advise</Label>
              </div>
              <Textarea 
                value={advice}
                onChange={(e) => setAdvice(e.target.value)}
                placeholder="..." 
                className="min-h-[70px] text-xs leading-relaxed" 
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Stethoscope className="h-3 w-3 text-primary" />
                <Label className="font-headline text-[10px] font-bold uppercase text-primary">Medications</Label>
              </div>
              <Textarea 
                value={meds}
                onChange={(e) => setMeds(e.target.value)}
                placeholder="..." 
                className="min-h-[70px] text-xs leading-relaxed" 
              />
            </div>
          </div>

          <div className="pt-6 flex justify-between items-end border-t border-dashed">
            <div className="text-[10px] text-muted-foreground space-y-0.5 italic">
                <p className="font-bold text-primary">* Valid for 21 days only from date of issue.</p>
                <p>* Please carry this card on every visit.</p>
            </div>
            <div className="text-center w-40 border-t border-primary pt-1">
              <p className="font-headline text-[10px] font-bold text-primary">Akash Kumar Gupta</p>
              <p className="text-[9px] text-muted-foreground">Consultant Optometrist</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
