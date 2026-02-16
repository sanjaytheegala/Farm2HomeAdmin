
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
import { Loader2, RefreshCcw, CheckCircle2, TrendingUp, MapPin } from "lucide-react"
import { fetchMarketPrices } from "@/ai/flows/market-prices-flow"
import { toast } from "@/hooks/use-toast"

const STATES_DATA = {
  "Telangana": ["Hyderabad", "Nizamabad", "Warangal", "Khammam"],
  "Andhra Pradesh": ["Guntur", "Vijayawada", "Visakhapatnam", "Chittoor"],
  "Karnataka": ["Bangalore", "Mysore", "Kolar", "Belgaum"],
  "Tamil Nadu": ["Chennai", "Erode", "Coimbatore", "Salem"],
  "Kerala": ["Kochi", "Wayanad", "Palakkad"],
  "Goa": ["North Goa", "South Goa"]
}

export default function MarketPricesPage() {
  const [selectedState, setSelectedState] = useState("")
  const [selectedDistrict, setSelectedDistrict] = useState("")
  const [isFetching, setIsFetching] = useState(false)
  const [fetchedPrices, setFetchedPrices] = useState<any[] | null>(null)
  const [approvingIds, setApprovingIds] = useState<Set<string>>(new Set())

  const firestore = useFirestore()

  async function handleFetchPrices() {
    if (!selectedState || !selectedDistrict) {
      toast({ title: "Error", description: "Please select state and district.", variant: "destructive" })
      return
    }

    setIsFetching(true)
    try {
      const result = await fetchMarketPrices({ state: selectedState, district: selectedDistrict })
      setFetchedPrices(result.prices)
    } catch (err) {
      console.error(err)
      toast({ title: "Sync Failed", description: "Could not fetch AI price data.", variant: "destructive" })
    } finally {
      setIsFetching(false)
    }
  }

  async function handleApprove(priceData: any, index: number) {
    const id = `price-${index}`
    setApprovingIds(prev => new Set(prev).add(id))

    try {
      const rateRef = doc(collection(firestore, "market_rates"))
      await setDoc(rateRef, {
        ...priceData,
        state: selectedState,
        district: selectedDistrict,
        date: new Date().toISOString().split('T')[0],
        approvedAt: serverTimestamp(),
      })
      
      toast({ title: "Success", description: `${priceData.cropName} prices approved and saved.` })
      // Mark as approved in UI
      setFetchedPrices(prev => prev ? prev.filter((_, i) => i !== index) : null)
    } catch (err) {
      console.error(err)
      toast({ title: "Error", description: "Failed to save to database.", variant: "destructive" })
    } finally {
      setApprovingIds(prev => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }

  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">Market Price Control</h2>
        <p className="text-muted-foreground">AI-assisted market rate synchronization and validation.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1 shadow-md border-white/50 bg-white/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" /> Region Selection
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
              className="w-full rounded-full gap-2 shadow-lg" 
              onClick={handleFetchPrices} 
              disabled={isFetching || !selectedDistrict}
            >
              {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
              Fetch Live Prices
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 shadow-md border-white/50 glass-effect">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" /> AI Verification Queue
            </CardTitle>
            <CardDescription>Review and approve prices before they go live for farmers.</CardDescription>
          </CardHeader>
          <CardContent>
            {!fetchedPrices ? (
              <div className="flex h-[300px] flex-col items-center justify-center text-muted-foreground">
                <RefreshCcw className="h-12 w-12 mb-4 opacity-10" />
                <p>No data fetched yet. Select a region and begin sync.</p>
              </div>
            ) : fetchedPrices.length === 0 ? (
              <div className="flex h-[300px] flex-col items-center justify-center text-primary">
                <CheckCircle2 className="h-12 w-12 mb-4" />
                <p className="font-semibold">All prices approved for this session!</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 border-none">
                    <TableHead>Crop</TableHead>
                    <TableHead>Min/Max</TableHead>
                    <TableHead>Modal</TableHead>
                    <TableHead>Market Source</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fetchedPrices.map((p, idx) => (
                    <TableRow key={idx} className="hover:bg-primary/5 transition-colors">
                      <TableCell className="font-bold">{p.cropName}</TableCell>
                      <TableCell className="text-sm">
                        <span className="text-red-500">₹{p.minPrice}</span> / <span className="text-green-600">₹{p.maxPrice}</span>
                      </TableCell>
                      <TableCell className="font-mono text-primary font-bold">₹{p.modalPrice}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold">{p.sourceMarket}</span>
                          <span className="text-[10px] text-muted-foreground line-clamp-1">{p.reasoning}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="rounded-full border-primary text-primary hover:bg-primary hover:text-white"
                          disabled={approvingIds.has(`price-${idx}`)}
                          onClick={() => handleApprove(p, idx)}
                        >
                          {approvingIds.has(`price-${idx}`) ? <Loader2 className="h-3 w-3 animate-spin" /> : "Approve"}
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
