
"use client"

import { useState } from "react"
import { collection, doc, serverTimestamp } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { deleteDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates"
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
  MoreHorizontal
} from "lucide-react"

export default function CropsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const firestore = useFirestore()

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const { data: crops, isLoading } = useCollection(cropsQuery)

  const filteredCrops = (crops || []).filter(crop => {
    return (crop.cropName?.toLowerCase() || "").includes(searchTerm.toLowerCase())
  })

  const formatDate = (dateValue: any) => {
    if (!dateValue) return 'N/A';
    try {
      const date = dateValue?.toDate ? dateValue.toDate() : new Date(dateValue);
      return date.toLocaleDateString('en-GB'); 
    } catch (e) {
      return 'N/A';
    }
  }

  const handleDelete = (crop: any) => {
    const cropRef = doc(firestore, "crops", crop.id);
    deleteDocumentNonBlocking(cropRef);

    const notificationRef = collection(firestore, "notifications");
    addDocumentNonBlocking(notificationRef, {
      farmerId: crop.farmerId,
      message: `Operational alert: The inventory item '${crop.cropName}' has been removed by system administration.`,
      timestamp: serverTimestamp(),
      status: 'unread'
    });
  };

  return (
    <main className="flex-1 space-y-6 p-6 lg:p-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Inventory Management</h2>
          <p className="text-sm text-muted-foreground">Comprehensive overview of all agricultural assets and status.</p>
        </div>
        <Button className="rounded-md">
          <Plus className="h-4 w-4 mr-2" /> Add Record
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Filter by name..." 
            className="pl-9 bg-background h-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Card className="rounded-md border shadow-none overflow-hidden">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Item Name</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Category</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Price</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Qty</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Status</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Added</TableHead>
                <TableHead className="text-right font-semibold text-xs uppercase tracking-wider">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCrops.map((crop) => (
                <TableRow key={crop.id} className="hover:bg-muted/10">
                  <TableCell className="font-medium">{crop.cropName}</TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">{crop.category}</span>
                  </TableCell>
                  <TableCell className="text-sm">
                    ${crop.price}/{crop.unit || 'unit'}
                  </TableCell>
                  <TableCell className="text-sm font-mono">
                    {crop.quantity}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] uppercase font-bold px-2 py-0">
                      {crop.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDate(crop.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(crop)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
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
