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
  TrendingUp
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

export default function CropsPage() {
  const [searchTerm, setSearchTerm] = useState("")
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
    if (!marketRates || !cropName) return null;
    // Find the most recent modal price for a crop with a matching name
    const match = marketRates.find(rate => 
      rate.crop_name?.toLowerCase().trim() === cropName.toLowerCase().trim()
    );
    return match ? match.modal_price_per_kg : null;
  }

  const isLoading = isCropsLoading;

  return (
    <main className="flex-1 space-y-6 p-6 lg:p-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Inventory Management</h2>
          <p className="text-sm text-muted-foreground">Manage agricultural assets uploaded by farmers.</p>
        </div>
        <Button className="rounded-md bg-[#4fa0ff] hover:bg-[#4fa0ff]/90">
          <Plus className="h-4 w-4 mr-2" /> Add Record
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Filter by name..." 
            className="pl-9 bg-background h-10 rounded-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Card className="rounded-md border shadow-none overflow-hidden glass-effect">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#4fa0ff]" />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Item Name</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Category</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Farmer Price</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Market Price</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Qty</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Status</TableHead>
                <TableHead className="text-right font-semibold text-xs uppercase tracking-wider">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCrops.map((crop) => {
                const officialRate = getMarketValue(crop.cropName);
                return (
                  <TableRow key={crop.id} className="hover:bg-[#4fa0ff]/5 transition-colors">
                    <TableCell className="font-medium">{crop.cropName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-bold px-2 py-0">
                        {crop.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-bold">
                      ₹{crop.price}/{crop.unit || 'kg'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {officialRate ? (
                        <div className="flex items-center gap-1.5 text-green-600 font-bold">
                          <TrendingUp className="h-3 w-3" />
                          ₹{officialRate}/kg
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-[10px] font-bold uppercase">No official rate</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm font-mono">
                      {crop.quantity}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={crop.status === "verified" ? "default" : crop.status === "invalid" ? "destructive" : "secondary"}
                        className="text-[10px] uppercase font-bold px-2 py-0"
                      >
                        {crop.status || "pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-destructive hover:bg-destructive/10 rounded-full"
                          onClick={() => handleDelete(crop)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredCrops.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-48 text-center text-muted-foreground text-sm italic">
                    No matching records found.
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
