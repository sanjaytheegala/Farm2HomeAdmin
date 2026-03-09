
"use client"

import { useState } from "react"
import { collection, doc, updateDoc } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Eye, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  RefreshCcw,
  Sparkles
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import Image from "next/image"

export default function VisionQueuePage() {
  const firestore = useFirestore()
  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const { data: crops } = useCollection(cropsQuery)

  const auditQueue = (crops || []).filter(c => c.status === "pending" || !c.status)
  const flaggedItems = (crops || []).filter(c => c.status === "invalid")

  async function handleAction(cropId: string, status: "available" | "invalid" | "pending") {
    try {
      await updateDoc(doc(firestore, "crops", cropId), { status });
      toast({ title: "Status Updated", description: `Item marked as ${status}.` });
    } catch (e) {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    }
  }

  return (
    <main className="p-8 lg:p-12 space-y-10 max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-black tracking-tight text-slate-900">AI Vision Audit</h2>
          <p className="text-slate-500 font-medium text-sm">Visual protocol for verifying crop authenticity.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-[#7553f1]/10 rounded-xl border border-[#7553f1]/20">
          <Sparkles className="h-4 w-4 text-[#7553f1]" />
          <span className="text-[10px] font-black text-[#7553f1] uppercase tracking-[0.2em]">Vision Processor: Online</span>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <RefreshCcw className="h-5 w-5 text-[#4fa0ff]" />
            <h3 className="text-xl font-bold text-slate-900">Live Audit Queue</h3>
            <Badge className="bg-slate-200 text-slate-700 font-bold ml-2">{auditQueue.length}</Badge>
          </div>
          
          <div className="grid gap-4">
            {auditQueue.length === 0 ? (
              <Card className="border-dashed border-2 p-12 flex flex-col items-center justify-center text-slate-400 bg-white/50">
                <CheckCircle2 className="h-10 w-10 mb-2 opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest">Queue is Clear</p>
              </Card>
            ) : (
              auditQueue.map((item) => (
                <Card key={item.id} className="border-none master-shadow overflow-hidden group">
                  <div className="flex h-32">
                    <div className="relative w-40 overflow-hidden shrink-0">
                      <Image 
                        src={item.imageUrl || "https://picsum.photos/seed/placeholder/400/300"} 
                        alt={item.cropName} 
                        fill 
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <CardContent className="p-4 flex flex-1 items-center justify-between">
                      <div className="space-y-1">
                        <div className="text-sm font-black text-slate-900">{item.cropName}</div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">District: {item.district || 'Unassigned'}</div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleAction(item.id, "available")} className="h-9 px-4 rounded-lg gap-2 border-green-200 text-green-600 hover:bg-green-50">
                          <CheckCircle2 className="h-4 w-4" /> Approve
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleAction(item.id, "invalid")} className="h-9 px-4 rounded-lg gap-2 border-red-200 text-red-600 hover:bg-red-50">
                          <XCircle className="h-4 w-4" /> Flag
                        </Button>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))
            )}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <h3 className="text-xl font-bold text-slate-900">Flagged Items Review</h3>
            <Badge variant="destructive" className="font-bold ml-2">{flaggedItems.length}</Badge>
          </div>

          <div className="grid gap-4">
            {flaggedItems.map((item) => (
              <Card key={item.id} className="border-none master-shadow bg-red-50/30 border-l-4 border-red-500">
                <CardContent className="p-6">
                  <div className="flex items-start gap-6">
                    <div className="relative h-24 w-24 rounded-xl overflow-hidden shadow-sm shrink-0">
                      <Image src={item.imageUrl} alt="flagged" fill className="object-cover grayscale" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="space-y-1">
                        <p className="text-xs font-black text-red-600 uppercase tracking-widest">Rejection Protocol: Irrelevant Content</p>
                        <p className="text-sm font-bold text-slate-700">"{item.verificationReason || 'No produce detected in visual scan.'}"</p>
                      </div>
                      <div className="flex gap-3">
                        <Button className="h-9 bg-slate-900 text-white rounded-lg px-6 font-bold text-xs" onClick={() => handleAction(item.id, "available")}>Force Approve</Button>
                        <Button variant="ghost" className="h-9 text-red-600 font-bold text-xs" onClick={() => handleAction(item.id, "pending")}>Reject & Remove</Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
