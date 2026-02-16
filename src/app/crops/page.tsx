
"use client"

import { useState } from "react"
import { collection, doc, serverTimestamp, updateDoc } from "firebase/firestore"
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
  ShieldCheck,
  ShieldAlert,
  Sparkles
} from "lucide-react"
import { verifyCropImage } from "@/ai/flows/verify-crop-image-flow"
import { toast } from "@/hooks/use-toast"

export default function CropsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [verifyingId, setVerifyingId] = useState<string | null>(null)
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
    toast({ title: "Deleted", description: "Inventory item removed." })
  };

  async function handleAIVerify(crop: any) {
    if (!crop.imageUrl) {
      toast({ title: "Error", description: "No image found for this crop.", variant: "destructive" });
      return;
    }

    setVerifyingId(crop.id);
    try {
      const result = await verifyCropImage({ photoDataUri: crop.imageUrl });
      const cropRef = doc(firestore, "crops", crop.id);
      
      await updateDoc(cropRef, {
        status: result.isValid ? "verified" : "invalid",
        verificationReason: result.reason,
        updatedAt: serverTimestamp()
      });

      toast({ 
        title: result.isValid ? "Verified" : "Invalid Content", 
        description: result.reason,
        variant: result.isValid ? "default" : "destructive"
      });
    } catch (err) {
      console.error(err);
      toast({ title: "AI Error", description: "Image verification failed.", variant: "destructive" });
    } finally {
      setVerifyingId(null);
    }
  }

  return (
    <main className="flex-1 space-y-6 p-6 lg:p-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Inventory Management</h2>
          <p className="text-sm text-muted-foreground">Verify and manage agricultural assets uploaded by farmers.</p>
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
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Status</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">AI Insight</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Price</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Qty</TableHead>
                <TableHead className="text-right font-semibold text-xs uppercase tracking-wider">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCrops.map((crop) => (
                <TableRow key={crop.id} className="hover:bg-[#4fa0ff]/5 transition-colors">
                  <TableCell className="font-medium">{crop.cropName}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] uppercase font-bold px-2 py-0">
                      {crop.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={crop.status === "verified" ? "default" : crop.status === "invalid" ? "destructive" : "secondary"}
                      className="text-[10px] uppercase font-bold px-2 py-0"
                    >
                      {crop.status || "pending"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col max-w-[200px]">
                      <span className="text-[10px] text-muted-foreground italic line-clamp-1">
                        {crop.verificationReason || "Awaiting verification..."}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    ${crop.price}/{crop.unit || 'kg'}
                  </TableCell>
                  <TableCell className="text-sm font-mono">
                    {crop.quantity}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-8 w-8 text-[#4fa0ff] border-[#4fa0ff]/20 hover:bg-[#4fa0ff]/10 rounded-full"
                        title="AI Verify Image"
                        disabled={verifyingId === crop.id}
                        onClick={() => handleAIVerify(crop)}
                      >
                        {verifyingId === crop.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                      </Button>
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
