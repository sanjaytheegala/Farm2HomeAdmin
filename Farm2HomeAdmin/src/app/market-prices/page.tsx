
"use client"

import { useState } from "react"
import { collection, serverTimestamp } from "firebase/firestore"
import { useFirestore, addDocumentNonBlocking } from "@/firebase/index"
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
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { TrendingUp, MapPin, Loader2, Send } from "lucide-react"
import { fetchMarketPrices } from "@/ai/flows/market-prices-flow"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const DISTRICTS_BY_STATE: Record<string, string[]> = {
  telangana: [
    "Adilabad", "Bhadradri Kothagudem", "Hyderabad", "Jagtial", "Jangaon", 
    "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar", 
    "Khammam", "Kumuram Bheem", "Mahabubabad", "Mahabubnagar", "Mancherial", 
    "Medak", "Medchal–Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda", 
    "Narayanpet", "Nirmal", "Nizamabad", "Peddapalli", "Rajanna Sircilla", 
    "Rangareddy", "Sangareddy", "Siddipet", "Suryapet", "Vikarabad", 
    "Wanaparthy", "Warangal", "Hanamkonda", "Yadadri Bhuvanagiri"
  ],
  andhra_pradesh: [
    "Alluri Sitharama Raju", "Anakapalli", "Anantapur", "Annamayya", "Bapatla", "Chittoor",
    "East Godavari", "Eluru", "Guntur", "Kakinada", "Konaseema", "Krishna", "Kurnool",
    "Nandyal", "Nellore", "NTR", "Palnadu", "Parvathipuram Manyam", "Prakasam",
    "Srikakulam", "Sri Sathya Sai", "Tirupati", "Visakhapatnam", "Vizianagaram",
    "West Godavari", "YSR"
  ],
  karnataka: ["Bangalore Urban", "Bangalore Rural", "Belgaum", "Bellary", "Bidar", "Dharwad", "Gulbarga", "Mysore"],
  tamil_nadu: ["Chennai", "Coimbatore", "Madurai", "Salem", "Trichy", "Erode"],
}

export default function MarketPricesPage() {
  const [state, setState] = useState("telangana")
  const [district, setDistrict] = useState("")
  const [isFetching, setIsFetching] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [fetchedData, setFetchedData] = useState<any | null>(null)
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set())
  
  const firestore = useFirestore()

  async function handleSync() {
    if (!state || !district) {
      toast({ title: "Configuration Required", description: "Select both State and District to search.", variant: "destructive" })
      return
    }

    setIsFetching(true)
    try {
      const result = await fetchMarketPrices({ state, district })
      setFetchedData(result)
      setSelectedIndices(new Set(result.prices.map((_: any, i: number = 0) => i)))
      toast({ title: "Search Complete", description: `Fetched verified rates for ${district}.` })
    } catch (err) {
      toast({ title: "AI Error", description: "Could not fetch market rates from official sources.", variant: "destructive" })
    } finally {
      setIsFetching(false)
    }
  }

  function handleApproveSelected() {
    const toPublish = fetchedData?.prices.filter((_: any, idx: number) => selectedIndices.has(idx))
    
    if (!toPublish || toPublish.length === 0) {
      toast({ title: "No Selection", description: "Please select at least one crop to publish.", variant: "destructive" })
      return
    }

    setIsPublishing(true)
    
    toPublish.forEach((item: any) => {
      addDocumentNonBlocking(collection(firestore, "market_rates"), {
        ...item,
        state,
        district,
        date: new Date().toISOString().split('T')[0],
        last_updated: serverTimestamp()
      })
    })

    toast({ title: "Batch Published", description: `${toPublish.length} items successfully queued for publication.` })
    setFetchedData(null)
    setSelectedIndices(new Set())
    setIsPublishing(false)
  }

  const toggleSelect = (idx: number) => {
    const next = new Set(selectedIndices)
    if (next.has(idx)) {
      next.delete(idx)
    } else {
      next.add(idx)
    }
    setSelectedIndices(next)
  }

  return (
    <main className="p-6 lg:p-10 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">Market Intelligence</h2>
          <p className="text-sm text-slate-500 dark:text-muted-foreground">AI-driven extraction of official government market rates.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-card px-3 py-1.5 rounded-tr-xl rounded-bl-xl border dark:border-border shadow-sm">
            <MapPin className="h-4 w-4 text-primary" />
            <Select value={state} onValueChange={(val) => { setState(val); setDistrict(""); }}>
              <SelectTrigger className="w-[160px] border-none shadow-none focus:ring-0 text-xs font-bold bg-transparent">
                <SelectValue placeholder="Select State" />
              </SelectTrigger>
              <SelectContent className="bg-card dark:border-border rounded-tr-xl rounded-bl-xl">
                <SelectItem value="telangana">Telangana</SelectItem>
                <SelectItem value="andhra_pradesh">Andhra Pradesh</SelectItem>
                <SelectItem value="karnataka">Karnataka</SelectItem>
                <SelectItem value="tamil_nadu">Tamil Nadu</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 bg-white dark:bg-card px-3 py-1.5 rounded-tr-xl rounded-bl-xl border dark:border-border shadow-sm">
            <MapPin className="h-4 w-4 text-slate-400 dark:text-muted-foreground" />
            <Select value={district} onValueChange={setDistrict}>
              <SelectTrigger className="w-[180px] border-none shadow-none focus:ring-0 text-xs font-bold bg-transparent">
                <SelectValue placeholder="Select District" />
              </SelectTrigger>
              <SelectContent className="bg-card dark:border-border rounded-tr-xl rounded-bl-xl">
                {DISTRICTS_BY_STATE[state]?.map((d) => (
                  <SelectItem key={d} value={d.toLowerCase()}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={handleSync} 
            disabled={isFetching || isPublishing}
            className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none bg-primary hover:bg-primary/90 px-8 h-10 font-bold transition-all active:scale-95 shadow-lg"
          >
            {isFetching ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Extract AI Rates
          </Button>
        </div>
      </div>

      <Card className="border-none dark:border dark:border-border shadow-sm overflow-hidden bg-white dark:bg-card rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none">
        <CardHeader className="bg-slate-50/50 dark:bg-muted px-6 py-4 border-b dark:border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg font-bold text-slate-900 dark:text-foreground">Live Pricing Table</CardTitle>
            </div>
            {fetchedData && (
              <Button 
                onClick={handleApproveSelected} 
                disabled={isPublishing || selectedIndices.size === 0}
                className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none bg-green-600 hover:bg-green-700 px-6 h-10 gap-2 text-xs font-bold shadow-md transition-all active:scale-95"
              >
                {isPublishing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                Publish Approved ({selectedIndices.size})
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-muted">
              <TableRow className="dark:border-border">
                <TableHead className="w-[50px] px-6"></TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Crop Analysis</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Market Category</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Min/Max (Per KG)</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Modal (Per KG)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!fetchedData ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-slate-400 dark:text-muted-foreground italic text-sm">
                    Select a state and district to trigger high-precision market extraction.
                  </TableCell>
                </TableRow>
              ) : (
                fetchedData.prices.map((item: any, idx: number) => (
                  <TableRow key={idx} className="hover:bg-slate-50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0">
                    <TableCell className="px-6">
                      <Checkbox 
                        checked={selectedIndices.has(idx)}
                        onCheckedChange={() => toggleSelect(idx)}
                        className="dark:border-border"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-slate-800 dark:text-foreground">{item.crop_name}</div>
                      <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-bold uppercase tracking-widest">{item.sourceMarket}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-bold px-2 py-0 dark:border-border dark:text-sidebar-foreground rounded-tr-md rounded-bl-md rounded-tl-none rounded-br-none shadow-sm">
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-mono text-slate-500 dark:text-muted-foreground">
                      ₹{item.min_price_per_kg} - ₹{item.max_price_per_kg}
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-primary/10 text-primary border-none font-bold rounded-tr-md rounded-bl-md rounded-tl-none rounded-br-none shadow-sm">
                        ₹{item.modal_price_per_kg}/KG
                      </Badge>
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
