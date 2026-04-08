
"use client";

import React, { useState, useEffect, useCallback, useRef, use } from "react";
import { collection, doc } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index";
import { deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow } from
"@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger } from
"@/components/ui/dropdown-menu";
import {
  Search,
  Pencil,
  Trash2,
  Loader2,
  TrendingUp,
  SlidersHorizontal,
  MapPin,
  X,
  Leaf,
  Info,
  ShoppingCart } from
"lucide-react";
import { toast } from "@/hooks/use-toast";
import { fetchSingleCropPrice } from "@/ai/flows/single-crop-price-lookup-flow";
import { cn } from "@/lib/utils";

const STATE_ABBR = {
  telangana: "TG",
  andhra_pradesh: "AP",
  tamil_nadu: "TN",
  kerala: "KL",
  karnataka: "KA",
  goa: "GOA",
};

export default function CropsPage({
  params: paramsPromise,
  searchParams: searchParamsPromise
}) {
  const params = use(paramsPromise);
  const searchParams = use(searchParamsPromise);
  const initialFarmerId = searchParams.farmerId;

  const [view, setView] = useState("farmer");
  const [searchTerm, setSearchTerm] = useState("");
  const [state] = useState("telangana");
  const [defaultDistrict] = useState("nizamabad");
  const [aiPrices, setAiPrices] = useState({});
  const [loadingCrops, setLoadingCrops] = useState({});
  const [failedLookups, setFailedLookups] = useState(new Set());
  const [editingCrop, setEditingCrop] = useState(null);
  const [editForm, setEditForm] = useState({
    cropName: "",
    price: "",
    quantity: "",
    district: "",
    state: "",
    unit: "",
    status: ""
  });
  const [sortConfig, setSortConfig] = useState({
    field: "cropName",
    direction: "asc"
  });

  const triggeredSearches = useRef(new Set());
  const firestore = useFirestore();

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore]);
  const { data: crops, isLoading: isCropsLoading } = useCollection(cropsQuery);

  // Fetch orders to show consumer crop requests
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore]);
  const { data: orders, isLoading: isOrdersLoading } = useCollection(ordersQuery);

  const ratesQuery = useMemoFirebase(() => collection(firestore, "market_rates"), [firestore]);
  const { data: marketRates } = useCollection(ratesQuery);

  const getMarketValue = useCallback((cropName, cropDistrict) => {
    if (!cropName) return null;
    // Check AI prices first (keyed by cropName)
    if (aiPrices[cropName]) return aiPrices[cropName];
    if (!marketRates) return null;
    const districtToMatch = (cropDistrict || defaultDistrict).toLowerCase().trim();
    const nameToMatch = cropName.toLowerCase().trim();
    const match = marketRates.find((rate) =>
      rate.crop_name?.toLowerCase().trim() === nameToMatch &&
      rate.district?.toLowerCase().trim() === districtToMatch
    );
    // If no district match, try name-only match as fallback
    if (!match) {
      const nameOnly = marketRates.find((rate) =>
        rate.crop_name?.toLowerCase().trim() === nameToMatch
      );
      return nameOnly ? nameOnly.modal_price_per_kg : null;
    }
    return match.modal_price_per_kg;
  }, [aiPrices, marketRates, defaultDistrict]);

  const handleAISearch = useCallback(async (cropName, cropDistrict, silent = false) => {
    if (!cropName || loadingCrops[cropName] || aiPrices[cropName]) return;

    setLoadingCrops((prev) => ({ ...prev, [cropName]: true }));
    const districtToSearch = cropDistrict || defaultDistrict;

    try {
      const result = await fetchSingleCropPrice({ cropName, state, district: districtToSearch });
      setAiPrices((prev) => ({ ...prev, [cropName]: result.modalPricePerKg }));
      if (!silent) {
        toast({
          title: "AI Lookup Success",
          description: `Verified ${result.crop} rate: ₹${result.modalPricePerKg}/kg via ${result.source} (${result.dataDate}).`
        });
      }
    } catch (err) {
      setFailedLookups((prev) => {
        const next = new Set(prev);
        next.add(cropName);
        return next;
      });
      if (!silent) {
        toast({
          title: "AI Error",
          description: `Could not retrieve high-precision market value for ${cropName}.`,
          variant: "destructive"
        });
      }
    } finally {
      setLoadingCrops((prev) => ({ ...prev, [cropName]: false }));
    }
  }, [state, defaultDistrict, aiPrices, loadingCrops]);

  useEffect(() => {
    if (!crops || isCropsLoading || !marketRates || view !== 'farmer') return;

    crops.forEach((crop) => {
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
  }, [crops, isCropsLoading, marketRates, getMarketValue, handleAISearch, loadingCrops, aiPrices, failedLookups, view]);

  // Farmer crops: filter by farmerId if provided
  const sortedAndFilteredCrops = [...(crops || [])].
  filter((crop) => {
    const searchMatch = (crop.cropName?.toLowerCase() || "").includes(searchTerm.toLowerCase());
    const farmerMatch = initialFarmerId ? crop.farmerId === initialFarmerId : true;
    return searchMatch && farmerMatch;
  }).
  sort((a, b) => {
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

  // Consumer requests: derive from orders collection
  const filteredConsumerOrders = [...(orders || [])].
  filter((order) => {
    const name = order.cropName || order.itemName || "";
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  }).
  sort((a, b) => {
    const nameA = (a.cropName || a.itemName || "").toLowerCase();
    const nameB = (b.cropName || b.itemName || "").toLowerCase();
    if (nameA < nameB) return sortConfig.direction === 'asc' ? -1 : 1;
    if (nameA > nameB) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleDelete = (crop) => {
    if (confirm("Permanently remove this inventory item?")) {
      const cropRef = doc(firestore, "crops", crop.id);
      deleteDocumentNonBlocking(cropRef);
      toast({ title: "Deletion Initiated", description: "Inventory removal protocol sent." });
    }
  };

  const openEditCrop = (crop) => {
    setEditingCrop(crop);
    setEditForm({
      cropName: crop.cropName || "",
      price: crop.price?.toString() || "",
      quantity: crop.quantity || "",
      district: crop.district || "",
      state: crop.state || "",
      unit: crop.unit || "",
      status: crop.status || ""
    });
  };

  const handleSaveCrop = () => {
    if (!editingCrop) return;

    const cropRef = doc(firestore, "crops", editingCrop.id);
    updateDocumentNonBlocking(cropRef, {
      cropName: editForm.cropName.trim(),
      price: editForm.price === "" ? editForm.price : Number(editForm.price),
      quantity: editForm.quantity,
      district: editForm.district.trim(),
      state: editForm.state.trim(),
      unit: editForm.unit.trim(),
      status: editForm.status.trim()
    });

    toast({ title: "Crop Updated", description: "Inventory changes saved." });
    setEditingCrop(null);
  };

  const isLoading = view === "farmer" ? isCropsLoading : isOrdersLoading;

  return (
    <main className="flex-1 space-y-6 p-6 lg:p-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">Crops Management</h2>
          <p className="text-sm text-slate-500 dark:text-muted-foreground">Manage agricultural assets and compare against live market prices.</p>
        </div>
        <div className="flex items-center gap-3">
          {initialFarmerId &&
          <Badge variant="secondary" className="gap-2 px-3 py-1.5 h-10 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 border-green-100 dark:border-green-900/30">
              <Leaf className="h-3.5 w-3.5" /> 
              Filtering by Farmer 
              <button onClick={() => window.history.replaceState(null, '', '/crops')} className="hover:text-green-900 dark:hover:text-green-200 ml-1">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          }
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none border-slate-200 dark:border-border text-slate-600 dark:text-sidebar-foreground hover:bg-slate-50 dark:hover:bg-accent h-10 w-10 p-0 transition-all active:scale-95">
                <SlidersHorizontal className="h-4 w-4" /> 
                <span className="sr-only">Filters</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none border-slate-200 dark:border-border bg-card">
              <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-muted-foreground p-3">Sort By Column</DropdownMenuLabel>
              <DropdownMenuSeparator className="dark:bg-border" />
              <DropdownMenuRadioGroup value={sortConfig.field} onValueChange={(val) => setSortConfig((prev) => ({ ...prev, field: val }))}>
                <DropdownMenuRadioItem value="cropName" className="text-sm font-medium py-2.5 cursor-pointer">Item Name</DropdownMenuRadioItem>
                {view === "farmer" && <>
                  <DropdownMenuRadioItem value="price" className="text-sm font-medium py-2.5 cursor-pointer">Farmer Price</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="quantity" className="text-sm font-medium py-2.5 cursor-pointer">Quantity</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="status" className="text-sm font-medium py-2.5 cursor-pointer">Status</DropdownMenuRadioItem>
                </>}
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator className="dark:bg-border" />
              <DropdownMenuRadioGroup value={sortConfig.direction} onValueChange={(val) => setSortConfig((prev) => ({ ...prev, direction: val }))}>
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
            className="pl-9 bg-white dark:bg-card rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none border-slate-200 dark:border-border h-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} />
          
        </div>
        
        <div className="flex items-center gap-4 bg-slate-50 dark:bg-muted/50 p-2 rounded-tr-xl rounded-bl-xl border dark:border-border shadow-inner">
          <Label
            htmlFor="view-toggle"
            className={cn(
              "text-[10px] uppercase tracking-widest cursor-pointer transition-colors",
              view === "farmer" ? "text-slate-900 dark:text-white font-black" : "text-slate-400 dark:text-muted-foreground/30 font-medium"
            )}>
            
            Farmers
          </Label>
          
          <Switch
            id="view-toggle"
            checked={view === "consumer"}
            onCheckedChange={(checked) => setView(checked ? "consumer" : "farmer")}
            className="bg-slate-200/50 dark:bg-slate-800/50 data-[state=checked]:bg-slate-200/50 data-[state=unchecked]:bg-slate-200/50 dark:data-[state=checked]:bg-slate-800/50 dark:data-[state=unchecked]:bg-slate-800/50 [&_span]:bg-slate-900 dark:[&_span]:bg-white border-none shadow-sm" />
          

          <Label
            htmlFor="view-toggle"
            className={cn(
              "text-[10px] uppercase tracking-widest cursor-pointer transition-colors",
              view === "consumer" ? "text-slate-900 dark:text-white font-black" : "text-slate-400 dark:text-muted-foreground/30 font-medium"
            )}>
            
            Consumers
          </Label>
        </div>
      </div>

      <Card className="rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none border dark:border-border shadow-sm overflow-hidden bg-white dark:bg-card">
        {isLoading ?
        <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div> :
        view === "farmer" ?
        <Table>
            <TableHeader className="bg-slate-50/50 dark:bg-muted">
              <TableRow className="hover:bg-transparent border-b dark:border-border">
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground py-5 pl-8">Item Name</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Farmer Price</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Qty</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Location</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Status</TableHead>
                <TableHead className="text-right font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground pr-8">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedAndFilteredCrops.map((crop) => {
              const isSearching = loadingCrops[crop.cropName];
              const hasFailed = failedLookups.has(crop.cropName);

              return (
                <TableRow key={crop.id} className="hover:bg-slate-50/50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0">
                    <TableCell className="font-bold text-slate-900 dark:text-foreground py-5 pl-8">{crop.cropName}</TableCell>
                    <TableCell className="text-sm font-bold text-slate-800 dark:text-sidebar-foreground">
                      ₹{crop.price}/{crop.unit || 'kg'}
                    </TableCell>
                    <TableCell className="text-sm font-mono font-bold text-slate-600 dark:text-muted-foreground">{crop.quantity}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-muted-foreground uppercase tracking-tight">
                        <MapPin className="h-3 w-3 opacity-40" />
                        {crop.district
                          ? `${crop.district}${crop.state ? ', ' + (STATE_ABBR[crop.state.toLowerCase().replace(/ /g, '_')] || crop.state.toUpperCase()) : ''}`
                          : 'Nizamabad, TG'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                      className={cn("text-[10px] uppercase font-black px-2.5 py-0.5 border-none rounded-tr-lg rounded-bl-lg rounded-tl-none rounded-br-none",
                      crop.status === "available" ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-[#4ade80]" :
                      crop.status === "invalid" ? "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400" :
                      "bg-slate-100 text-slate-500 dark:bg-sidebar-accent dark:text-sidebar-foreground"
                      )}>
                      
                        {crop.status === "available" ? "AVAILABLE" : crop.status || "pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-blue-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none"
                          onClick={() => openEditCrop(crop)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none"
                          onClick={() => handleDelete(crop)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>);

            })}
              {(!sortedAndFilteredCrops || sortedAndFilteredCrops.length === 0) &&
            <TableRow>
                  <TableCell colSpan={6} className="h-48 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Info className="h-8 w-8 text-slate-300 dark:text-slate-700" />
                      <span className="text-sm font-medium text-slate-400 dark:text-slate-600">No active inventory recorded in this view.</span>
                    </div>
                  </TableCell>
                </TableRow>
            }
            </TableBody>
          </Table> :

        /* Consumer view — show crop requests derived from orders */
        <Table>
            <TableHeader className="bg-slate-50/50 dark:bg-muted">
              <TableRow className="hover:bg-transparent border-b dark:border-border">
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground py-5 pl-8">Crop Requested</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Customer ID</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Order Value</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Order Date</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredConsumerOrders.map((order) =>
              <TableRow key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0">
                  <TableCell className="font-bold text-slate-900 dark:text-foreground py-5 pl-8">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4 text-primary/50" />
                      {order.cropName || order.itemName || 'Batch Order'}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs font-mono text-slate-500 dark:text-muted-foreground">
                    {order.customerId ? order.customerId.slice(0, 12) + '...' : 'N/A'}
                  </TableCell>
                  <TableCell className="text-sm font-bold text-slate-800 dark:text-sidebar-foreground">
                    ₹{order.totalAmount?.toLocaleString() || '—'}
                  </TableCell>
                  <TableCell className="text-sm text-slate-500 dark:text-muted-foreground">
                    {order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={cn(
                        "text-[10px] uppercase font-black px-2.5 py-0.5 border-none rounded-tr-lg rounded-bl-lg rounded-tl-none rounded-br-none",
                        order.status?.toLowerCase() === "delivered"
                          ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-[#4ade80]"
                          : order.status?.toLowerCase() === "shipped"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400"
                          : "bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400"
                      )}>
                      {order.status || "Pending"}
                    </Badge>
                  </TableCell>
                </TableRow>
              )}
              {(!filteredConsumerOrders || filteredConsumerOrders.length === 0) &&
              <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <ShoppingCart className="h-8 w-8 text-slate-300 dark:text-slate-700" />
                      <span className="text-sm font-medium text-slate-400 dark:text-slate-600">No consumer crop requests found.</span>
                    </div>
                  </TableCell>
                </TableRow>
              }
            </TableBody>
          </Table>
        }
      </Card>

      <Dialog open={!!editingCrop} onOpenChange={(open) => !open && setEditingCrop(null)}>
        <DialogContent className="sm:max-w-lg rounded-tr-[3rem] rounded-bl-[3rem] rounded-tl-none rounded-br-none border-none bg-white dark:bg-card">
          <DialogHeader>
            <DialogTitle className="text-slate-900 dark:text-foreground">Edit Crop</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="cropName">Crop Name</Label>
              <Input id="cropName" value={editForm.cropName} onChange={(e) => setEditForm((prev) => ({ ...prev, cropName: e.target.value }))} />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="price">Farmer Price</Label>
                <Input id="price" type="number" value={editForm.price} onChange={(e) => setEditForm((prev) => ({ ...prev, price: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input id="quantity" value={editForm.quantity} onChange={(e) => setEditForm((prev) => ({ ...prev, quantity: e.target.value }))} />
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="district">District</Label>
                <Input id="district" value={editForm.district} onChange={(e) => setEditForm((prev) => ({ ...prev, district: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" value={editForm.state} onChange={(e) => setEditForm((prev) => ({ ...prev, state: e.target.value }))} />
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="unit">Unit</Label>
                <Input id="unit" value={editForm.unit} onChange={(e) => setEditForm((prev) => ({ ...prev, unit: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Input id="status" value={editForm.status} onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value }))} />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setEditingCrop(null)}>Cancel</Button>
              <Button onClick={handleSaveCrop}>Save Changes</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </main>);

}