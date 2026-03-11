"use client"

import React, { useState } from "react"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  Loader2, 
  TrendingUp, 
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

export default function DemandsPage() {
  const [newDemand, setNewDemand] = useState({ crop_name: "", quantity: 0, district: "", target_price: 0 })
  const [isAdding, setIsAdding] = useState(false)
  
  const firestore = useFirestore()
  const demandsQuery = useMemoFirebase(() => collection(firestore, "market_demands"), [firestore])
  const { data: demands, isLoading } = useCollection(demandsQuery)

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const { data: crops } = useCollection(cropsQuery)

  async function handleAddDemand() {
    if (!newDemand.crop_name || !newDemand.quantity) return
    setIsAdding(true)
    try {
      await addDoc(collection(firestore, "market_demands"), {
        ...newDemand,
        quantity_needed: newDemand.quantity,
        status: "Active",
        createdAt: serverTimestamp()
      })
      setNewDemand({ crop_name: "", quantity: 0, district: "", target_price: 0 })
      toast({ title: "Demand Logged", description: "Market demand has been updated." })
    } catch (e) {
      toast({ title: "Error", description: "Failed to log demand.", variant: "destructive" })
    } finally {
      setIsAdding(false)
    }
  }

  const analyzeGap = (cropName: string | undefined | null) => {
    if (!cropName) return { supply: 0, demand: 0, gap: 0 };
    
    const normalizedName = cropName.toString().toLowerCase().trim();
    
    const supply = crops?.filter(c => (c.cropName || "").toString().toLowerCase().trim() === normalizedName)
      .reduce((acc, c) => acc + (c.quantity || 0), 0) || 0
    const demand = demands?.filter(d => (d.crop_name || "").toString().toLowerCase().trim() === normalizedName)
      .reduce((acc, d) => acc + (d.quantity_needed || d.quantity || 0), 0) || 0
    return { supply, demand, gap: demand - supply }
  }

  const uniqueCropNames = Array.from(new Set((demands || []).map(d => d.crop_name).filter(Boolean))) as string[];

  return (
    <main className="p-6 lg:p-10 space-y-10 animate-in fade-in duration-500">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">Market Demand Intelligence</h2>
        <p className="text-slate-500 dark:text-muted-foreground text-sm">Track consumer needs and identify supply chain gaps.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1 border-none shadow-sm bg-white dark:bg-card rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none overflow-hidden">
          <CardHeader>
            <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400">Log Consumer Demand</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input placeholder="Crop Name (e.g. Rice)" value={newDemand.crop_name} onChange={e => setNewDemand({...newDemand, crop_name: e.target.value})} className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none" />
            <Input type="number" placeholder="Quantity Needed (KG)" value={newDemand.quantity} onChange={e => setNewDemand({...newDemand, quantity: Number(e.target.value)})} className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none" />
            <Input placeholder="District" value={newDemand.district} onChange={e => setNewDemand({...newDemand, district: e.target.value})} className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none" />
            <Input type="number" placeholder="Target Price (per KG)" value={newDemand.target_price} onChange={e => setNewDemand({...newDemand, target_price: Number(e.target.value)})} className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none" />
            <Button onClick={handleAddDemand} disabled={isAdding} className="w-full h-12 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none bg-slate-900 text-white font-bold">
              {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Update Demand Log
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-none shadow-sm overflow-hidden bg-white dark:bg-card rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none">
          <CardHeader className="bg-slate-50/50 dark:bg-muted border-b dark:border-border">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg font-bold">Supply-Demand Matrix</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary/30" />
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-slate-50 dark:bg-muted">
                  <TableRow className="dark:border-border">
                    <TableHead className="px-6 font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Market Commodity</TableHead>
                    <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Demand (KG)</TableHead>
                    <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Supply (KG)</TableHead>
                    <TableHead className="px-6 text-right font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Intelligence Gap</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {uniqueCropNames.map((cropName) => {
                    const { supply, demand, gap } = analyzeGap(cropName)
                    return (
                      <TableRow key={cropName} className="hover:bg-slate-50 dark:hover:bg-accent border-b dark:border-border">
                        <TableCell className="px-6 font-bold text-slate-900 dark:text-foreground">{cropName}</TableCell>
                        <TableCell className="text-sm font-mono font-bold text-blue-600">{demand.toLocaleString()}</TableCell>
                        <TableCell className="text-sm font-mono font-bold text-green-600">{supply.toLocaleString()}</TableCell>
                        <TableCell className="px-6 text-right">
                          <Badge className={cn("text-[10px] font-black uppercase rounded-tr-lg rounded-bl-lg rounded-tl-none rounded-br-none px-2.5", gap > 0 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600")}>
                            {gap > 0 ? `Shortage: ${gap}KG` : "Surplus Available"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {uniqueCropNames.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="h-48 text-center text-slate-400 italic">No demand records currently logged.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
