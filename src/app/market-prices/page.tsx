
"use client"

import { useState } from "react"
import { collection, doc, serverTimestamp, setDoc } from "firebase/firestore"
import { useFirestore } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Loader2, RefreshCcw, CheckCircle2, Search, Globe, ShieldCheck } from "lucide-react"
import { fetchMarketPrices } from "@/ai/flows/market-prices-flow"
import { toast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

const STATES_DATA = {
  "Telangana": ["Hyderabad", "Nizamabad", "Warangal", "Khammam", "Karimnagar", "Nalgonda"],
  "Andhra Pradesh": ["Guntur", "Vijayawada", "Visakhapatnam", "Chittoor", "Madanapalle", "Kurnool"],
  "Karnataka": ["Bangalore", "Mysore", "Kolar", "Belgaum", "Hubli", "Shimoga"],
  "Tamil Nadu": ["Chennai", "Erode", "Coimbatore", "Salem", "Madurai", "Tiruchirappalli"],
  "Kerala": ["Kochi", "Wayanad", "Palakkad", "Thiruvananthapuram", "Kozhikode"],
  "Goa": ["North Goa", "South Goa"]
}

export default function MarketPricesPage() {
  const [selectedState, setSelectedState] = useState("")
  const [selectedDistrict, setSelectedDistrict] = useState("")
  const [isFetching, setIsFetching] = useState(false)
  const [fetchedPrices, setFetchedPrices] = useState<any[] | null>(null)
  const [publishingIds, setPublishingIds] = useState<Set<number>>(new Set())

  const firestore = useFirestore()

  async function handleFetchPrices() {
    if (!selectedState || !selectedDistrict) {
      toast({ title: "Region Required", description: "Select state and district." })
      return
    }

    setIsFetching(true)
    setFetchedPrices(null)
    try {
      const result = await fetchMarketPrices({ state: selectedState, district: selectedDistrict })
      setFetchedPrices(result.prices)
      toast({ title: "Sync Complete", description: `Fetched ${result.prices.length} crop rates.` })
    } catch (err) {
      toast({ title: "AI Sync Failed", description: "Could not retrieve regional averages.", variant: "destructive" })
    } finally {
      setIsFetching(false)
    }
  }

  async function handlePublish(priceData: any, index: number) {
    setPublishingIds(prev => new Set(prev).add(index))

    try {
      const docId = `${selectedDistrict}_${priceData.crop_name}`.replace(/\s+/g, '_').toLowerCase();
      const rateRef = doc(firestore, "market_rates", docId);
      
      await setDoc(rateRef, {
        crop_name: priceData.crop_name,
        category: priceData.category,
        state: selectedState,
        district: selectedDistrict,
        min_price_per_kg: priceData.min_price_per_kg,
        max_price_per_kg: priceData.max_price_per_kg,
        modal_price_per_kg: priceData.modal_price_per_kg,
        sourceMarket: priceData.sourceMarket,
        status: "Published",
        date: new Date().toISOString().split('T')[0],
        last_updated: serverTimestamp(),
      })
      
      toast({ title: "Published", description: `${priceData.crop_name} is now live.` })
      setFetchedPrices(prev => prev ? prev.filter((_, i) => i !== index) : null)
    } catch (err) {
      toast({ title: "Database Error", description: "Failed to publish.", variant: "destructive" })
    } finally {
      setPublishingIds(prev => {
        const next = new Set(prev)
        next.delete(index)
        return next
      })
    }
  }

  return (
    <main className="flex-1 space-y-8 p-6 lg:p-10 animate-in fade-in duration-700">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight text-slate-800">Market Intelligence</h2>
        <p className="text-slate-500 text-sm max-w-2xl">
          Authorized synchronization of official per-KG market rates.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        <Card className="lg:col-span-1 shadow-sm border-none bg-white rounded-2xl">
          <CardHeader>
            <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
              <Globe className="h-3 w-3 text-[#4fa0ff]" /> Geographic Filter
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">State</label>
              <Select value={selectedState} onValueChange={(val) => { setSelectedState(val); setSelectedDistrict("") }}>
                <SelectTrigger className="rounded-xl bg-slate-50 border-none h-11">
                  <SelectValue placeholder="Select State" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(STATES_DATA).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">District</label>
              <Select value={selectedDistrict} onValueChange={setSelectedDistrict} disabled={!selectedState}>
                <SelectTrigger className="rounded-xl bg-slate-50 border-none h-11">
                  <SelectValue placeholder="Select District" />
                </SelectTrigger>
                <SelectContent>
                  {selectedState && STATES_DATA[selectedState as keyof typeof STATES_DATA].map(d => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              className="w-full rounded-xl gap-2 bg-[#4fa0ff] hover:bg-[#4fa0ff]/90 h-11 shadow-lg shadow-[#4fa0ff]/20 font-bold" 
              onClick={handleFetchPrices} 
              disabled={isFetching || !selectedDistrict}
            >
              {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
              Fetch Rates
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 shadow-sm border-none bg-white rounded-2xl overflow-hidden">
          <CardHeader className="border-b border-slate-50 px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-green-500" /> Sync Queue
                </CardTitle>
                <CardDescription className="text-xs">Review cross-referenced averages before publishing.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {!fetchedPrices ? (
              <div className="flex h-[400px] flex-col items-center justify-center text-slate-300">
                <Search className="h-12 w-12 mb-4 opacity-10" />
                <p className="text-sm font-medium">Define a region to load market intelligence.</p>
              </div>
            ) : fetchedPrices.length === 0 ? (
              <div className="flex h-[400px] flex-col items-center justify-center text-green-500">
                <CheckCircle2 className="h-12 w-12 mb-4" />
                <p className="font-bold">All Rates Published</p>
                <p className="text-xs text-slate-400 mt-1">Regional database is fully synchronized.</p>
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="border-none">
                    <TableHead className="py-4 font-bold text-[10px] uppercase text-slate-400 px-8">Crop Intelligence</TableHead>
                    <TableHead className="py-4 font-bold text-[10px] uppercase text-slate-400">Range (₹/KG)</TableHead>
                    <TableHead className="py-4 font-bold text-[10px] uppercase text-slate-400">Modal</TableHead>
                    <TableHead className="py-4 font-bold text-[10px] uppercase text-slate-400 text-right px-8">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fetchedPrices.map((p, idx) => (
                    <TableRow key={idx} className="hover:bg-slate-50 border-b border-slate-50">
                      <TableCell className="py-6 px-8">
                        <div className="font-bold text-slate-800">{p.crop_name}</div>
                        <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{p.category}</div>
                      </TableCell>
                      <TableCell className="py-6">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span className="text-red-400">₹{p.min_price_per_kg}</span>
                          <span className="text-slate-200">|</span>
                          <span className="text-[#4fa0ff]">₹{p.max_price_per_kg}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-6">
                        <Badge variant="secondary" className="bg-[#4fa0ff]/10 text-[#4fa0ff] border-none font-black text-xs px-3 py-1">
                          ₹{p.modal_price_per_kg}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-6 text-right px-8">
                        <Button 
                          size="sm" 
                          className="rounded-full bg-slate-900 hover:bg-slate-800 text-[10px] font-bold px-5"
                          disabled={publishingIds.has(idx)}
                          onClick={() => handlePublish(p, idx)}
                        >
                          {publishingIds.has(idx) ? <Loader2 className="h-3 w-3 animate-spin" /> : "Approve & Publish"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
