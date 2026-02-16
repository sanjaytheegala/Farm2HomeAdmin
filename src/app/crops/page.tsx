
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
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Pencil, 
  Trash2,
  Loader2, 
  Calendar, 
  Sprout 
} from "lucide-react"
import Image from "next/image"

export default function CropsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const firestore = useFirestore()

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const { data: crops, isLoading } = useCollection(cropsQuery)

  const filteredCrops = (crops || []).filter(crop => {
    const nameMatch = (crop.cropName?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    const categoryMatch = categoryFilter === "all" || crop.category?.toLowerCase() === categoryFilter.toLowerCase()
    return nameMatch && categoryMatch
  })

  const formatDate = (dateValue: any) => {
    if (!dateValue) return 'N/A';
    try {
      // Handle Firestore Timestamp object or Date string
      const date = dateValue?.toDate ? dateValue.toDate() : new Date(dateValue);
      return date.toLocaleDateString('en-GB'); // DD/MM/YYYY format
    } catch (e) {
      return 'Invalid Date';
    }
  }

  const handleDelete = (crop: any) => {
    const cropRef = doc(firestore, "crops", crop.id);
    deleteDocumentNonBlocking(cropRef);

    // Create notification for the farmer
    const notificationRef = collection(firestore, "notifications");
    addDocumentNonBlocking(notificationRef, {
      farmerId: crop.farmerId,
      message: `Your crop ${crop.cropName} has been removed by the Admin.`,
      timestamp: serverTimestamp(),
      status: 'unread'
    });
  };

  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between animate-in fade-in slide-in-from-top-4 duration-500">
        <div>
          <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">Manage Crops</h2>
          <p className="text-muted-foreground">Monitor inventory, pricing, and submission history from the real-time crops collection.</p>
        </div>
        <Button className="gap-2 shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-6">
          <Plus className="h-4 w-4" /> Add New Crop
        </Button>
      </div>

      <Card className="p-4 shadow-md border-white/50 glass-effect animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search by crop name..." 
              className="pl-9 bg-muted/30 border-none rounded-full focus-visible:ring-primary/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px] bg-muted/30 border-none rounded-full focus:ring-primary/50">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="vegetables">Vegetables</SelectItem>
                <SelectItem value="grains">Grains</SelectItem>
                <SelectItem value="fruit">Fruit</SelectItem>
                <SelectItem value="dairy">Dairy</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary/50" />
        </div>
      ) : (
        <Card className="overflow-hidden border-white/50 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-700">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="w-[100px]">Image</TableHead>
                <TableHead>Crop Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submission Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCrops.map((crop) => (
                <TableRow key={crop.id} className="group hover:bg-primary/5 transition-all">
                  <TableCell>
                    <div className="relative h-12 w-12 rounded-lg overflow-hidden border">
                      <Image 
                        src={crop.imageUrl || `https://picsum.photos/seed/${crop.id}/100/100`} 
                        alt={crop.cropName || "Crop"} 
                        fill 
                        className="object-cover"
                        data-ai-hint="crop agriculture"
                      />
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {crop.cropName}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-secondary/10 text-secondary-foreground">
                      {crop.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    ${crop.price}/{crop.unit || 'unit'}
                  </TableCell>
                  <TableCell>
                    {crop.quantity}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={crop.status?.toLowerCase() === 'available' ? 'default' : 'secondary'}
                      className={crop.status?.toLowerCase() === 'available' ? 'bg-primary' : ''}
                    >
                      {crop.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-primary" />
                      {formatDate(crop.createdAt)}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary rounded-full transition-all">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary rounded-full transition-all">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive rounded-full transition-all"
                        onClick={() => handleDelete(crop)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredCrops.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <Sprout className="h-12 w-12 opacity-20" />
                      <p className="text-lg font-medium">No crops found</p>
                      <p className="text-sm">Try adjusting your search or filters.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      )}
    </main>
  )
}
