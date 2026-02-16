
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
import { Loader2, RefreshCcw, CheckCircle2, TrendingUp, MapPin, Search } from "lucide-react"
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
  const [approvingIds, setApprovingIds] = useState<Set<number>>(new Set())

  const firestore = useFirestore()

  async function handleFetchPrices() {
    if (!selectedState || !selectedDistrict) {
      toast({ title: "Error", description: "Please select state and district.", variant: "destructive" })
      return
    }

    setIsFetching(true)
    setFetchedPrices(null)
    try {
      const result = await fetchMarketPrices({ state: selectedState, district: selectedDistrict })
      setFetchedPrices(result.prices)
      toast({ title: "Sync Complete", description: `Fetched rates for ${result.prices.length} crops.` })
    } catch (err) {
      console.error(err)
      toast({ title: "Sync Failed", description: "Could not fetch AI price data.", variant: "destructive" })
    } finally {
      setIsFetching(false)
    }
  }

  async function handleApprove(priceData: any, index: number) {
    setApprovingIds(prev => new Set(prev).add(index))

    try {
      const rateRef = doc(collection(firestore, "market_rates"))
      await setDoc(rateRef, {
        crop_name: priceData.crop_name,
        category: priceData.category || "General",
        state: selectedState,
        district: selectedDistrict,
        min_price_per_kg: priceData.min_price_per_kg,
        max_price_per_kg: priceData.max_price_per_kg,
        modal_price_per_kg: priceData.modal_price_per_kg,
        sourceMarket: priceData.sourceMarket,
        date: new Date().toISOString().split('T')[0],
        last_updated: serverTimestamp(),
      })
      
      toast({ title: "Approved", description: `${priceData.crop_name} saved to database.` })
      setFetchedPrices(prev => prev ? prev.filter((_, i) => i !== index) : null)
    } catch (err) {
      console.error(err)
      toast({ title: "Error", description: "Failed to save to database.", variant: "destructive" })
    } finally {
      setApprovingIds(prev => {
        const next = new Set(prev)
        next.delete(index)
        return next
      })
    }
  }

  async function handleApproveAll() {
    if (!fetchedPrices) return;
    setIsFetching(true);
    let count = 0;
    try {
      for (let i = 0; i < fetchedPrices.length; i++) {
        const p = fetchedPrices[i];
        const rateRef = doc(collection(firestore, "market_rates"))
        await setDoc(rateRef, {
          crop_name: p.crop_name,
          category: p.category || "General",
          state: selectedState,
          district: selectedDistrict,
          min_price_per_kg: p.min_price_per_kg,
          max_price_per_kg: p.max_price_per_kg,
          modal_price_per_kg: p.modal_price_per_kg,
          sourceMarket: p.sourceMarket,
          date: new Date().toISOString().split('T')[0],
          last_updated: serverTimestamp(),
        });
        count++;
      }
      setFetchedPrices([]);
      toast({ title: "Success", description: `Approved and saved ${count} records.` });
    } catch (err) {
      console.error(err);
      toast({ title: "Partial Success", description: `Saved ${count} records before error.`, variant: "destructive" });
    } finally {
      setIsFetching(false);
    }
  }

  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">Market Rate Control</h2>
        <p className="text-muted-foreground">AI-assisted market rate synchronization (Price per KG conversion).</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="lg:col-span-1 shadow-md border-white/50 bg-white/50 backdrop-blur-sm h-fit">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#4fa0ff]" /> Region Selection
            </CardTitle>
            <CardDescription>Select state and district to fetch live rates.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">State</label>
              <Select value={selectedState} onValueChange={(val) => { setSelectedState(val); setSelectedDistrict("") }}>
                <SelectTrigger className="rounded-full bg-white/80">
                  <SelectValue placeholder="Select State" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(STATES_DATA).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">District</label>
              <Select value={selectedDistrict} onValueChange={setSelectedDistrict} disabled={!selectedState}>
                <SelectTrigger className="rounded-full bg-white/80">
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
              className="w-full rounded-full gap-2 shadow-lg bg-[#4fa0ff] hover:bg-[#4fa0ff]/90" 
              onClick={handleFetchPrices} 
              disabled={isFetching || !selectedDistrict}
            >
              {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
              Fetch Live Prices
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 shadow-md border-white/50 glass-effect">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#4fa0ff]" /> Sync Queue (Per KG)
              </CardTitle>
              <CardDescription>Review Gemini-fetched rates before saving to database.</CardDescription>
            </div>
            {fetchedPrices && fetchedPrices.length > 0 && (
              <Button onClick={handleApproveAll} variant="outline" className="rounded-full border-[#4fa0ff] text-[#4fa0ff]">
                Approve All ({fetchedPrices.length})
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {!fetchedPrices ? (
              <div className="flex h-[400px] flex-col items-center justify-center text-muted-foreground bg-muted/5 rounded-lg border-dashed border-2">
                <Search className="h-12 w-12 mb-4 opacity-10" />
                <p>Select a region and click "Fetch Live Prices" to begin.</p>
              </div>
            ) : fetchedPrices.length === 0 ? (
              <div className="flex h-[400px] flex-col items-center justify-center text-[#4fa0ff]">
                <CheckCircle2 className="h-12 w-12 mb-4" />
                <p className="font-semibold text-lg">Verification Queue Clear!</p>
                <p className="text-sm text-muted-foreground">All prices for this region are approved.</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead>Crop Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Min/Max (per KG)</TableHead>
                      <TableHead>Modal (per KG)</TableHead>
                      <TableHead>Market Source</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fetchedPrices.map((p, idx) => (
                      <TableRow key={idx} className="hover:bg-[#4fa0ff]/5 transition-colors">
                        <TableCell>
                          <div className="font-bold">{p.crop_name}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px] uppercase font-bold px-2 py-0">
                            {p.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          <span className="text-red-500 font-medium">₹{p.min_price_per_kg}</span> / <span className="text-green-600 font-medium">₹{p.max_price_per_kg}</span>
                        </TableCell>
                        <TableCell className="font-mono text-[#4fa0ff] font-bold">₹{p.modal_price_per_kg}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold">{p.sourceMarket}</span>
                            <span className="text-[10px] text-muted-foreground line-clamp-1">{p.reasoning}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="rounded-full text-[#4fa0ff] hover:bg-[#4fa0ff]/10"
                            disabled={approvingIds.has(idx)}
                            onClick={() => handleApprove(p, idx)}
                          >
                            {approvingIds.has(idx) ? <Loader2 className="h-3 w-3 animate-spin" /> : "Approve"}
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
