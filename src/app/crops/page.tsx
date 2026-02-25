
"use client"

import React, { useState, useEffect, useCallback, useRef, use } from "react"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  Search, 
  Trash2,
  Loader2,
  TrendingUp,
  SlidersHorizontal,
  RefreshCw,
  MapPin,
  X,
  Leaf
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { fetchSingleCropPrice } from "@/ai/flows/single-crop-price-lookup-flow"

export default function CropsPage(props: { params: Promise<any>; searchParams: Promise<any> }) {
  // Use dynamic props directly to avoid enumeration errors in Next.js 15
  use(props.params);
  const searchParams = use(props.searchParams);
  const initialFarmerId = searchParams.farmerId;

  const [searchTerm, setSearchTerm] = useState("")
  const [state] = useState("telangana")
  const [defaultDistrict] = useState("nizamabad")
  const [aiPrices, setAiPrices] = useState<Record<string, number>>({})
  const [loadingCrops, setLoadingCrops] = useState<Record<string, boolean>>({})
  const [failedLookups, setFailedLookups] = useState<Set<string>>(new Set())
  const [sortConfig, setSortConfig] = useState<{ field: string; direction: 'asc' | 'desc' }>({
    field: "cropName",
    direction: "asc"
  })

  const triggeredSearches = useRef<Set<string>>(new Set())
  const firestore = useFirestore()

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const { data: crops, isLoading: isCropsLoading } = useCollection(cropsQuery)

  const ratesQuery = useMemoFirebase(() => collection(firestore, "market_rates"), [firestore])
  const { data: marketRates } = useCollection(ratesQuery)

  const getMarketValue = useCallback((cropName: string, cropDistrict?: string) => {
    if (aiPrices[cropName]) return aiPrices[cropName];
    if (!marketRates || !cropName) return null;
    const districtToMatch = cropDistrict || defaultDistrict;
    const match = marketRates.find(rate => 
      rate.crop_name?.toLowerCase().trim() === cropName.toLowerCase().trim() &&
      rate.district?.toLowerCase() === districtToMatch.toLowerCase()
    );
    return match ? match.modal_price_per_kg : null;
  }, [aiPrices, marketRates, defaultDistrict])

  const handleAISearch = useCallback(async (cropName: string, cropDistrict?: string, silent = false) => {
    if (!cropName || loadingCrops[cropName] || aiPrices[cropName]) return;
    
    setLoadingCrops(prev => ({ ...prev, [cropName]: true }));
    const districtToSearch = cropDistrict || defaultDistrict;
    
    try {
      const result = await fetchSingleCropPrice({ cropName, state, district: districtToSearch });
      setAiPrices(prev => ({ ...prev, [cropName]: result.modal_price_per_kg }));
      if (!silent) {
        toast({ 
          title: "AI Lookup Success", 
          description: `Found official rate for ${cropName} in ${districtToSearch} via ${result.source}.` 
        });
      }
    } catch (err) {
      setFailedLookups(prev => {
        const next = new Set(prev);
        next.add(cropName);
        return next;
      });
      if (!silent) {
        toast({ 
          title: "AI Error", 
          description: `Could not retrieve live market value for ${cropName}.`, 
          variant: "destructive" 
        });
      }
    } finally {
      setLoadingCrops(prev => ({ ...prev, [cropName]: false }));
    }
  }, [state, defaultDistrict, aiPrices, loadingCrops])

  const handleSyncAll = useCallback(() => {
    if (!crops) return;
    toast({ title: "Syncing All Rates", description: "Triggering high-precision AI market lookup." });
    triggeredSearches.current.clear();
    setFailedLookups(new Set());
    crops.forEach(crop => {
      if (crop.cropName) {
        handleAISearch(crop.cropName, crop.district, true);
      }
    });
  }, [crops, handleAISearch]);

  // Automated Search Logic: Trigger fetch if official rate is missing
  useEffect(() => {
    if (!crops || isCropsLoading || !marketRates) return;
    
    crops.forEach(crop => {
      const name = crop.cropName;
      if (!name) return;
      
      const rate = getMarketValue(name, crop.district);
      const isSearching = !!loadingCrops[name];
      const isAlreadyFound = !!aiPrices[name];
      const alreadyTriggered = triggeredSearches.current.has(name);
      const isFailed = failedLookups.has(name);
      
      if (!rate && !isSearching && !isAlreadyFound && !alreadyTriggered && !isFailed) {
        triggeredSearches.current.add(name);
        handleAISearch(name, crop.district, true);
      }
    });
  }, [crops, isCropsLoading, marketRates, getMarketValue, handleAISearch, loadingCrops, aiPrices, failedLookups]);

  const sortedAndFilteredCrops = [...(crops || [])]
    .filter(crop => {
      const searchMatch = (crop.cropName?.toLowerCase() || "").includes(searchTerm.toLowerCase());
      const farmerMatch = initialFarmerId ? crop.farmerId === initialFarmerId : true;
      return searchMatch && farmerMatch;
    })
    .sort((a, b) => {
      const { field, direction } = sortConfig;
      let valA = a[field];
      let valB = b[field];

      if (field === 'marketPrice') {
        valA = getMarketValue(a.cropName, a.district) || 0;
        valB = getMarketValue(b.cropName, b.district) || 0;
      }

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return direction === 'asc' ? -1 : 1;
      if (valA > valB) return direction === 'asc' ? 1 : -1;
      return 0;
    });

  const handleDelete = (crop: any) => {
    const cropRef = doc(firestore, "crops", crop.id);
    deleteDocumentNonBlocking(cropRef);
    toast({ title: "Deleted", description: "Inventory item removed." })
  };

  const isAnyLoading = Object.values(loadingCrops).some(v => v);

  return (
    <main className="flex-1 space-y-6 p-6 lg:p-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">Inventory Management</h2>
          <p className="text-sm text-slate-500 dark:text-muted-foreground">Manage agricultural assets and compare against live market prices.</p>
        </div>
        <div className="flex items-center gap-3">
          {initialFarmerId && (
            <Badge variant="secondary" className="gap-2 px-3 py-1.5 h-10 rounded-xl bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 border-green-100 dark:border-green-900/30">
              <Leaf className="h-3.5 w-3.5" /> 
              Filtering by Farmer 
              <button onClick={() => window.history.replaceState(null, '', '/crops')} className="hover:text-green-900 dark:hover:text-green-200 ml-1">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="rounded-xl border-slate-200 dark:border-border text-slate-600 dark:text-sidebar-foreground hover:bg-slate-50 dark:hover:bg-accent h-10 w-10 p-0 transition-all active:scale-95">
                <SlidersHorizontal className="h-4 w-4" /> 
                <span className="sr-only">Filters</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl border-slate-200 dark:border-border bg-card">
              <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-muted-foreground p-3">Sort By Column</DropdownMenuLabel>
              <DropdownMenuSeparator className="dark:bg-border" />
              <DropdownMenuRadioGroup value={sortConfig.field} onValueChange={(val) => setSortConfig(prev => ({ ...prev, field: val }))}>
                <DropdownMenuRadioItem value="cropName" className="text-sm font-medium py-2.5 cursor-pointer">Item Name</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="price" className="text-sm font-medium py-2.5 cursor-pointer">Farmer Price</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="marketPrice" className="text-sm font-medium py-2.5 cursor-pointer">Market Price</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="quantity" className="text-sm font-medium py-2.5 cursor-pointer">Quantity</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="status" className="text-sm font-medium py-2.5 cursor-pointer">Status</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator className="dark:bg-border" />
              <DropdownMenuRadioGroup value={sortConfig.direction} onValueChange={(val) => setSortConfig(prev => ({ ...prev, direction: val as 'asc' | 'desc' }))}>
                <DropdownMenuRadioItem value="asc" className="text-sm font-medium py-2.5 cursor-pointer">Ascending</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="desc" className="text-sm font-medium py-2.5 cursor-pointer">Descending</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-muted-foreground" />
          <Input 
            placeholder="Search inventory..." 
            className="pl-9 bg-white dark:bg-card rounded-full border-slate-200 dark:border-border h-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button 
          variant="outline" 
          className="rounded-full gap-2 border-slate-200 dark:border-border bg-white dark:bg-card px-6 h-10 font-bold text-[10px] uppercase tracking-widest shadow-sm active:scale-95 transition-all"
          onClick={handleSyncAll}
          disabled={isAnyLoading}
        >
          {isAnyLoading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3 text-primary" />
          )}
          Sync All Rates
        </Button>
      </div>

      <Card className="rounded-2xl border dark:border-border shadow-sm overflow-hidden bg-white dark:bg-card">
        {isCropsLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-slate-50/50 dark:bg-muted">
              <TableRow className="hover:bg-transparent border-b dark:border-border">
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground py-5 pl-8">
                  Item Name
                </TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                  Farmer Price
                </TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                  Market Price
                </TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                  Qty
                </TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                  Location
                </TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="text-right font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground pr-8">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedAndFilteredCrops.map((crop) => {
                const officialRate = getMarketValue(crop.cropName, crop.district);
                const isSearching = loadingCrops[crop.cropName];
                const hasFailed = failedLookups.has(crop.cropName);
                
                return (
                  <TableRow key={crop.id} className="hover:bg-slate-50/50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0">
                    <TableCell className="font-bold text-slate-900 dark:text-foreground py-5 pl-8">{crop.cropName}</TableCell>
                    <TableCell className="text-sm font-bold text-slate-800 dark:text-sidebar-foreground">
                      ₹{crop.price}/{crop.unit || 'kg'}
                    </TableCell>
                    <TableCell>
                      {officialRate ? (
                        <div className="flex items-center gap-2 text-green-600 dark:text-[#4ade80] font-bold bg-green-50 dark:bg-green-500/10 px-3 py-1 rounded-full w-fit border border-green-100 dark:border-green-500/20 shadow-sm animate-in fade-in zoom-in-95 duration-300">
                          <TrendingUp className="h-3 w-3" />
                          ₹{officialRate}/kg
                          <Badge variant="outline" className="ml-1 text-[8px] h-3 px-1 border-green-200 dark:border-green-500/30 text-green-600/70 dark:text-green-400/70">LIVE AI</Badge>
                        </div>
                      ) : isSearching ? (
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary/60 animate-pulse">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Searching...
                        </div>
                      ) : hasFailed ? (
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          Rate Unavailable
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          Fetching AI Rate...
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm font-mono font-bold text-slate-600 dark:text-muted-foreground">
                      {crop.quantity}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-muted-foreground uppercase tracking-tight">
                        <MapPin className="h-3 w-3 opacity-40" />
                        {crop.district || 'Nizamabad'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={`text-[10px] uppercase font-black px-2.5 py-0.5 border-none ${
                          crop.status === "verified" ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-[#4ade80]" : 
                          crop.status === "invalid" ? "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400" : 
                          "bg-slate-100 text-slate-500 dark:bg-sidebar-accent dark:text-sidebar-foreground"
                        }`}
                      >
                        {crop.status === "verified" ? "AVAILABLE" : (crop.status || "pending")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-9 w-9 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl"
                        onClick={() => handleDelete(crop)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
              {sortedAndFilteredCrops.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-48 text-center text-slate-400 dark:text-muted-foreground italic font-medium">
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
