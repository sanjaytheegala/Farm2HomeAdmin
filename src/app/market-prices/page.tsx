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
import { Loader2, RefreshCcw, CheckCircle2, TrendingUp, MapPin, Search, Globe, ShieldCheck } from "lucide-react"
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
      toast({ title: "Selection Required", description: "Please select both state and district.", variant: "destructive" })
      return
    }

    setIsFetching(true)
    setFetchedPrices(null)
    try {
      const result = await fetchMarketPrices({ state: selectedState, district: selectedDistrict })
      setFetchedPrices(result.prices)
      toast({ title: "Precision Sync Complete", description: `Cross-referenced data for ${result.prices.length} district-specific crops.` })
    } catch (err) {
      console.error(err)
      toast({ title: "Data Source Error", description: "Gemini could not establish a reliable average for this region.", variant: "destructive" })
    } finally {
      setIsFetching(false)
    }
  }

  async function handlePublish(priceData: any, index: number) {
    setPublishingIds(prev => new Set(prev).add(index))

    try {
      // Use a deterministic ID to overwrite existing data for the same district/crop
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
      
      toast({ title: "Published", description: `${priceData.crop_name} rates are now live for ${selectedDistrict}.` })
      setFetchedPrices(prev => prev ? prev.filter((_, i) => i !== index) : null)
    } catch (err) {
      console.error(err)
      toast({ title: "Database Error", description: "Failed to publish rates to Firestore.", variant: "destructive" })
    } finally {
      setPublishingIds(prev => {
        const next = new Set(prev)
        next.delete(index)
        return next
      })
    }
  }

  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-10 bg-muted/10 min-h-screen">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
          Market Intelligence Console
        </h2>
        <p className="text-muted-foreground max-w-2xl">
          Authorized data synchronization for official market rates. All units are standardized to Price per KG.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        <Card className="lg:col-span-1 shadow-sm border-border bg-card h-fit">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Globe className="h-4 w-4" /> Regional Filter
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground/70">State Selection</label>
              <Select value={selectedState} onValueChange={(val) => { setSelectedState(val); setSelectedDistrict("") }}>
                <SelectTrigger className="rounded-md border-input bg-background">
                  <SelectValue placeholder="Choose State" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(STATES_DATA).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground/70">District Selection</label>
              <Select value={selectedDistrict} onValueChange={setSelectedDistrict} disabled={!selectedState}>
                <SelectTrigger className="rounded-md border-input bg-background">
                  <SelectValue placeholder="Choose District" />
                </SelectTrigger>
                <SelectContent>
                  {selectedState && STATES_DATA[selectedState as keyof typeof STATES_DATA].map(d => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              className="w-full rounded-md gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm" 
              onClick={handleFetchPrices} 
              disabled={isFetching || !selectedDistrict}
            >
              {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
              Fetch Official Market Rates
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 shadow-sm border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between border-b px-6 py-4">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" /> Verified Sync Queue
              </CardTitle>
              <CardDescription>Review cross-referenced averages before publishing to the platform.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {!fetchedPrices ? (
              <div className="flex h-[450px] flex-col items-center justify-center text-muted-foreground/60 bg-muted/5">
                <Search className="h-16 w-16 mb-4 opacity-10" />
                <p className="text-sm font-medium">Select a region to initiate data retrieval.</p>
              </div>
            ) : fetchedPrices.length === 0 ? (
              <div className="flex h-[450px] flex-col items-center justify-center text-primary">
                <CheckCircle2 className="h-16 w-16 mb-4" />
                <p className="font-bold text-xl">Queue Synchronized</p>
                <p className="text-sm text-muted-foreground mt-1">All rates for {selectedDistrict} are up to date.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="py-4 font-bold text-xs uppercase text-foreground/60">Crop Name</TableHead>
                      <TableHead className="py-4 font-bold text-xs uppercase text-foreground/60">Category</TableHead>
                      <TableHead className="py-4 font-bold text-xs uppercase text-foreground/60">Min/Max (₹/KG)</TableHead>
                      <TableHead className="py-4 font-bold text-xs uppercase text-foreground/60">Modal (₹/KG)</TableHead>
                      <TableHead className="py-4 font-bold text-xs uppercase text-foreground/60">Status</TableHead>
                      <TableHead className="py-4 font-bold text-xs uppercase text-foreground/60 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fetchedPrices.map((p, idx) => (
                      <TableRow key={idx} className="even:bg-muted/20 hover:bg-primary/5 transition-colors border-b">
                        <TableCell className="py-4">
                          <div className="font-bold text-foreground">{p.crop_name}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">{p.sourceMarket}</div>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge variant="outline" className="text-[10px] font-bold uppercase rounded-sm bg-background">
                            {p.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4 text-sm font-medium">
                          <span className="text-destructive">₹{p.min_price_per_kg}</span>
                          <span className="mx-2 text-muted-foreground">/</span>
                          <span className="text-primary">₹{p.max_price_per_kg}</span>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="font-bold text-lg text-primary">₹{p.modal_price_per_kg}</div>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge variant={p.status === 'Live' ? 'default' : 'secondary'} className="text-[10px] uppercase font-black px-2 py-0">
                            {p.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4 text-right">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="rounded-md border-primary text-primary hover:bg-primary hover:text-white font-bold text-xs px-4"
                            disabled={publishingIds.has(idx)}
                            onClick={() => handlePublish(p, idx)}
                          >
                            {publishingIds.has(idx) ? <Loader2 className="h-3 w-3 animate-spin" /> : "Publish to App"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
