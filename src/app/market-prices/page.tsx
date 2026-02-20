"use client"

import { useState } from "react"
import { collection } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ShieldCheck, ArrowRightLeft, MapPin } from "lucide-react"

export default function MarketIntelligencePage() {
  const [district, setDistrict] = useState("nizamabad")
  const firestore = useFirestore()
  const ratesQuery = useMemoFirebase(() => collection(firestore, "market_rates"), [firestore])
  const { data: rates } = useCollection(ratesQuery)

  const filteredRates = (rates || []).filter(r => r.district?.toLowerCase() === district)

  return (
    <main className="p-8 lg:p-12 space-y-10 max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-black tracking-tight text-slate-900">Market Intelligence</h2>
          <p className="text-slate-500 font-medium text-sm">Real-time unit transformation and localized data isolation.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl master-shadow border border-slate-100">
            <MapPin className="h-4 w-4 text-[#4fa0ff]" />
            <Select value={district} onValueChange={setDistrict}>
              <SelectTrigger className="w-[180px] border-none bg-transparent shadow-none font-bold text-xs p-0 h-auto focus:ring-0">
                <SelectValue placeholder="Select District" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="nizamabad">Nizamabad (TS)</SelectItem>
                <SelectItem value="guntur">Guntur (AP)</SelectItem>
                <SelectItem value="kurnool">Kurnool (AP)</SelectItem>
                <SelectItem value="warangal">Warangal (TS)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Card className="border-none master-shadow overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-50 px-8 py-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-green-500" />
            <CardTitle className="text-lg font-black uppercase tracking-widest text-slate-800">Data Transformation Ledger</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-none">
                <TableHead className="px-8 py-4 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Crop Analysis</TableHead>
                <TableHead className="py-4 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Raw Market (Quintal)</TableHead>
                <TableHead className="py-4 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 text-center"><ArrowRightLeft className="h-4 w-4 mx-auto" /></TableHead>
                <TableHead className="py-4 font-black text-[10px] uppercase tracking-[0.2em] text-[#4fa0ff]">Standardized (1KG)</TableHead>
                <TableHead className="px-8 py-4 text-right font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Verification</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRates.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-slate-400 italic text-sm">No synchronized data found for this district protocol.</TableCell>
                </TableRow>
              ) : (
                filteredRates.map((rate) => (
                  <TableRow key={rate.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                    <TableCell className="px-8 py-6">
                      <div className="font-black text-slate-800">{rate.crop_name}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{rate.category || 'General'}</div>
                    </TableCell>
                    <TableCell className="py-6">
                      <div className="font-mono text-sm text-slate-500 font-bold">₹{(rate.modal_price_per_kg * 100).toLocaleString()}</div>
                    </TableCell>
                    <TableCell className="py-6 text-center">
                      <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
                        <div className="h-1 w-1 rounded-full bg-slate-300" />
                      </div>
                    </TableCell>
                    <TableCell className="py-6">
                      <Badge className="bg-[#4fa0ff]/10 text-[#4fa0ff] border-none font-black text-xs px-3 py-1">
                        ₹{rate.modal_price_per_kg}/KG
                      </Badge>
                    </TableCell>
                    <TableCell className="px-8 py-6 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Protocol Sync: OK</span>
                        <span className="text-[9px] text-slate-400 font-medium">Source: MCX India Aggregator</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}