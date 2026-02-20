"use client"

import { useState } from "react"
import { collection, doc } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  Plus, 
  Search, 
  Trash2,
  Loader2,
  TrendingUp,
  Sparkles,
  Filter
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { fetchSingleCropPrice } from "@/ai/flows/single-crop-price-lookup-flow"

export default function CropsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  // We keep the state/district hooks for the AI lookup context, but remove them from the UI
  const [state] = useState("telangana")
  const [district] = useState("nizamabad")
  const [aiPrices, setAiPrices] = useState<Record<string, number>>({})
  const [loadingCrops, setLoadingCrops] = useState<Record<string, boolean>>({})

  const firestore = useFirestore()

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const { data: crops, isLoading: isCropsLoading } = useCollection(cropsQuery)

  const ratesQuery = useMemoFirebase(() => collection(firestore, "market_rates"), [firestore])
  const { data: marketRates } = useCollection(ratesQuery)

  const filteredCrops = (crops || []).filter(crop => {
    return (crop.cropName?.toLowerCase() || "").includes(searchTerm.toLowerCase())
  })

  const handleDelete = (crop: any) => {
    const cropRef = doc(firestore, "crops", crop.id);
    deleteDocumentNonBlocking(cropRef);
    toast({ title: "Deleted", description: "Inventory item removed." })
  };

  const getMarketValue = (cropName: string) => {
    if (aiPrices[cropName]) return aiPrices[cropName];
    if (!marketRates || !cropName) return null;
    const match = marketRates.find(rate => 
      rate.crop_name?.toLowerCase().trim() === cropName.toLowerCase().trim() &&
      rate.district?.toLowerCase() === district.toLowerCase()
    );
    return match ? match.modal_price_per_kg : null;
  }

  const handleAISearch = async (cropName: string) => {
    setLoadingCrops(prev => ({ ...prev, [cropName]: true }));
    try {
      const result = await fetchSingleCropPrice({ cropName, state, district });
      setAiPrices(prev => ({ ...prev, [cropName]: result.modal_price_per_kg }));
      toast({ 
        title: "AI Lookup Success", 
        description: `Found official rate for ${cropName} via ${result.source}.` 
      });
    } catch (err) {
      toast({ 
        title: "AI Error", 
        description: "Could not retrieve live market value.", 
        variant: "destructive" 
      });
    } finally {
      setLoadingCrops(prev => ({ ...prev, [cropName]: false }));
    }
  }

  return (
    <main className="flex-1 space-y-6 p-6 lg:p-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Inventory Management</h2>
          <p className="text-sm text-slate-500">Manage agricultural assets and compare against live market prices.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50">
            <Filter className="h-4 w-4 mr-2" /> Filters
          </Button>
          <Button className="rounded-xl bg-slate-900 hover:bg-slate-800 shadow-lg shadow-slate-200">
            <Plus className="h-4 w-4 mr-2" /> Add Record
          </Button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input 
          placeholder="Search inventory..." 
          className="pl-9 bg-white rounded-full border-slate-200 h-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card className="rounded-2xl border shadow-sm overflow-hidden bg-white">
        {isCropsLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="hover:bg-transparent border-b">
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 py-5 pl-8">Item Name</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500">Category</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500">Farmer Price</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500">Market Price</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500">Qty</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500">Status</TableHead>
                <TableHead className="text-right font-bold text-[10px] uppercase tracking-widest text-slate-500 pr-8">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCrops.map((crop) => {
                const officialRate = getMarketValue(crop.cropName);
                const isSearching = loadingCrops[crop.cropName];
                
                return (
                  <TableRow key={crop.id} className="hover:bg-slate-50/50 transition-colors border-b last:border-0">
                    <TableCell className="font-bold text-slate-900 py-5 pl-8">{crop.cropName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-bold px-2.5 py-0.5 border-slate-200">
                        {crop.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-bold text-slate-800">
                      ₹{crop.price}/{crop.unit || 'kg'}
                    </TableCell>
                    <TableCell>
                      {officialRate ? (
                        <div className="flex items-center gap-2 text-green-600 font-bold bg-green-50 px-3 py-1 rounded-full w-fit border border-green-100">
                          <TrendingUp className="h-3 w-3" />
                          ₹{officialRate}/kg
                        </div>
                      ) : (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleAISearch(crop.cropName)}
                          disabled={isSearching}
                          className="h-8 px-3 gap-2 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 rounded-full border border-primary/10"
                        >
                          {isSearching ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                          {isSearching ? 'Searching...' : 'Ask AI'}
                        </Button>
                      )}
                    </TableCell>
                    <TableCell className="text-sm font-mono font-bold text-slate-600">
                      {crop.quantity}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={`text-[10px] uppercase font-black px-2.5 py-0.5 border-none ${
                          crop.status === "verified" ? "bg-green-100 text-green-700" : 
                          crop.status === "invalid" ? "bg-red-100 text-red-700" : 
                          "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {crop.status || "pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-9 w-9 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl"
                        onClick={() => handleDelete(crop)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredCrops.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-48 text-center text-slate-400 italic font-medium">
                    No matching records found in inventory.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>
    </main>
  )
}
