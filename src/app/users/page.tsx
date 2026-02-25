
"use client"

import { useState, use } from "react"
import { collection, doc, deleteDoc, updateDoc } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { 
  Plus, 
  Search, 
  Pencil, 
  Trash2, 
  Loader2,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  UserCheck,
  Mail,
  Leaf,
  MapPin,
  X,
  ArrowLeft,
  CheckCircle2,
  XCircle
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useRouter } from "next/navigation"

export default function UsersPage(props: { params: Promise<any>; searchParams: Promise<any> }) {
  // Use dynamic props directly to avoid enumeration errors in Next.js 15
  const searchParams = use(props.searchParams);
  const initialRole = searchParams.role === "consumer" ? "consumer" : "farmer";

  const [view, setView] = useState<"farmer" | "consumer">(initialRole)
  const [searchTerm, setSearchTerm] = useState("")
  const [editingUser, setEditingUser] = useState<any | null>(null)
  const [viewingCropsForUser, setViewingCropsForUser] = useState<any | null>(null)
  
  const firestore = useFirestore()
  const router = useRouter()
  
  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore])
  const { data: users, isLoading } = useCollection(usersQuery)

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const { data: allCrops } = useCollection(cropsQuery)

  const filteredUsers = (users || []).filter(u => {
    const roleMatch = u.role?.toLowerCase() === view
    const searchMatch = (u.firstName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) || 
                       (u.email?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    return roleMatch && searchMatch
  })

  const farmerCrops = allCrops?.filter(c => c.farmerId === viewingCropsForUser?.id) || []

  async function handleDelete(userId: string) {
    if (confirm("Permanently delete this user record?")) {
      try {
        await deleteDoc(doc(firestore, "users", userId))
        toast({ title: "User Removed", description: "Record has been deleted from Firestore." })
      } catch (e) {
        toast({ title: "Error", description: "Failed to delete user.", variant: "destructive" })
      }
    }
  }

  async function handleUpdateStatus(userId: string, newStatus: string) {
    try {
      await updateDoc(doc(firestore, "users", userId), { status: newStatus });
      toast({ title: "Status Updated", description: `Account is now ${newStatus}.` });
      setEditingUser(null);
    } catch (e) {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    }
  }

  const handleUpdateCropStatus = (cropId: string, status: string) => {
    const cropRef = doc(firestore, "crops", cropId);
    updateDocumentNonBlocking(cropRef, { status });
    toast({ title: "Status Updated", description: `Crop marked as ${status}.` });
  };

  const handleDeleteCrop = (cropId: string) => {
    if (confirm("Delete this listing permanently?")) {
      const cropRef = doc(firestore, "crops", cropId);
      deleteDocumentNonBlocking(cropRef);
      toast({ title: "Listing Removed", description: "The crop listing has been deleted." });
    }
  };

  return (
    <main className="p-6 lg:p-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">User Management</h2>
          <p className="text-slate-500 dark:text-muted-foreground text-sm">Control center for marketplace participants.</p>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 bg-slate-50 dark:bg-muted/50 p-2 rounded-2xl border dark:border-border shadow-inner">
            <div className="flex items-center gap-2">
              <Label 
                htmlFor="view-toggle" 
                className={cn(
                  "text-[10px] uppercase tracking-widest cursor-pointer transition-colors",
                  view === "farmer" ? "text-slate-900 dark:text-white font-black" : "text-slate-400 dark:text-muted-foreground/30 font-medium"
                )}
              >
                Farmers
              </Label>
            </div>
            
            <Switch 
              id="view-toggle" 
              checked={view === "consumer"}
              onCheckedChange={(checked) => setView(checked ? "consumer" : "farmer")}
              className="bg-slate-200/50 dark:bg-slate-800/50 data-[state=checked]:bg-slate-200/50 data-[state=unchecked]:bg-slate-200/50 dark:data-[state=checked]:bg-slate-800/50 dark:data-[state=unchecked]:bg-slate-800/50 [&_span]:bg-slate-900 dark:[&_span]:bg-white border-none shadow-sm"
            />

            <div className="flex items-center gap-2">
              <Label 
                htmlFor="view-toggle" 
                className={cn(
                  "text-[10px] uppercase tracking-widest cursor-pointer transition-colors",
                  view === "consumer" ? "text-slate-900 dark:text-white font-black" : "text-slate-400 dark:text-muted-foreground/30 font-medium"
                )}
              >
                Consumers
              </Label>
            </div>
          </div>
          <Button className="rounded-full gap-2 px-6 shadow-sm dark:bg-primary dark:text-white">
            <Plus className="h-4 w-4" /> Add User
          </Button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-muted-foreground" />
        <Input 
          placeholder={`Search ${view}s...`} 
          className="pl-9 bg-white dark:bg-card rounded-full border-slate-200 dark:border-border"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card className="border-none shadow-sm overflow-hidden bg-white dark:bg-card">
        <CardHeader className="bg-slate-50/50 dark:bg-muted border-b dark:border-border">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg font-bold capitalize text-slate-900 dark:text-foreground">{view} Directory</CardTitle>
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
                  <TableHead className="px-6 font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Identity</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Contact</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Status</TableHead>
                  <TableHead className="px-6 text-right font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id} className="hover:bg-slate-50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0">
                    <TableCell className="px-6">
                      <div className="font-bold text-slate-900 dark:text-foreground">{user.firstName} {user.lastName}</div>
                      <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-bold uppercase tracking-widest">UID: {user.id.slice(0, 8)}</div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600 dark:text-sidebar-foreground">{user.email}</TableCell>
                    <TableCell>
                      <Badge className={user.status === 'Active' ? 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-[#4ade80]' : 'bg-slate-100 text-slate-500 dark:bg-muted dark:text-muted-foreground'} variant="outline">
                        {user.status || 'Active'}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 rounded-full hover:bg-slate-100 dark:hover:bg-sidebar-accent"
                          onClick={() => setEditingUser(user)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 rounded-full text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                          onClick={() => handleDelete(user.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredUsers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="h-48 text-center text-slate-400 dark:text-muted-foreground italic">No {view}s found.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent className="rounded-3xl sm:max-w-[480px] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-8 bg-slate-50/50 dark:bg-muted/50 border-b dark:border-border">
            <DialogTitle className="text-xl font-black tracking-tight uppercase text-slate-400">Admin Control Center</DialogTitle>
          </DialogHeader>
          {editingUser && (
            <div className="p-8 space-y-8">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-lg">
                  {editingUser.firstName?.[0]}{editingUser.lastName?.[0]}
                </div>
                <div className="space-y-0.5">
                  <p className="font-bold text-slate-900 dark:text-foreground leading-none">{editingUser.firstName} {editingUser.lastName}</p>
                  <p className="text-xs text-slate-500 font-medium">{editingUser.email}</p>
                </div>
                <Badge className="ml-auto bg-green-500/10 text-green-600 border-none font-bold uppercase text-[9px] tracking-widest">{editingUser.status}</Badge>
              </div>

              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Marketplace Protocol</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col gap-2 rounded-2xl border-slate-100 hover:border-primary/30 hover:bg-primary/5 transition-all group"
                    onClick={() => handleUpdateStatus(editingUser.id, 'Active')}
                  >
                    <ShieldCheck className="h-6 w-6 text-green-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-muted-foreground">Authorize Access</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col gap-2 rounded-2xl border-slate-100 hover:border-red-100 hover:bg-red-50/50 transition-all group"
                    onClick={() => handleUpdateStatus(editingUser.id, 'Inactive')}
                  >
                    <ShieldAlert className="h-6 w-6 text-red-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-muted-foreground">Suspend Access</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col gap-2 rounded-2xl border-slate-100 group"
                    onClick={() => {
                      setViewingCropsForUser(editingUser);
                      setEditingUser(null);
                    }}
                  >
                    <Leaf className="h-6 w-6 text-green-600 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-muted-foreground">View Listings</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col gap-2 rounded-2xl border-slate-100 group"
                    onClick={() => toast({ title: "Reset Initiated", description: "Security key recovery sent to registered email." })}
                  >
                    <KeyRound className="h-6 w-6 text-blue-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-muted-foreground">Reset Security</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col gap-2 rounded-2xl border-slate-100 group"
                    onClick={() => toast({ title: "Verification Req", description: "Identity audit scheduled for this profile." })}
                  >
                    <UserCheck className="h-6 w-6 text-violet-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-muted-foreground">Verify ID</span>
                  </Button>
                </div>
              </div>

              <Button 
                variant="ghost" 
                className="w-full rounded-2xl h-12 gap-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                onClick={() => toast({ title: "Messenger", description: "Contacting user via internal platform relay." })}
              >
                <Mail className="h-4 w-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Send Platform Message</span>
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewingCropsForUser} onOpenChange={(open) => !open && setViewingCropsForUser(null)}>
        <DialogContent className="rounded-3xl sm:max-w-[900px] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-card">
          <DialogHeader className="p-8 bg-slate-50/50 dark:bg-muted/50 border-b dark:border-border flex flex-row items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full hover:bg-slate-200 dark:hover:bg-accent -ml-2" 
              onClick={() => {
                setEditingUser(viewingCropsForUser);
                setViewingCropsForUser(null);
              }}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <DialogTitle className="text-xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Farmer Inventory Audit</DialogTitle>
              <p className="text-xs text-slate-500 mt-1 font-medium">Viewing agricultural assets for {viewingCropsForUser?.firstName} {viewingCropsForUser?.lastName}</p>
            </div>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto">
            <Table>
              <TableHeader className="bg-slate-50 dark:bg-muted sticky top-0 z-10">
                <TableRow className="dark:border-border">
                  <TableHead className="px-8 font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Item Name</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Price</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Qty</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Location</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Status</TableHead>
                  <TableHead className="px-8 font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {farmerCrops.map((crop) => (
                  <TableRow key={crop.id} className="hover:bg-slate-50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0">
                    <TableCell className="px-8 py-4 font-bold text-slate-900 dark:text-foreground">{crop.cropName}</TableCell>
                    <TableCell className="text-sm font-bold text-slate-800 dark:text-sidebar-foreground">₹{crop.price}/{crop.unit || 'kg'}</TableCell>
                    <TableCell className="text-sm font-mono font-bold text-slate-600 dark:text-muted-foreground">{crop.quantity}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-muted-foreground uppercase tracking-tight">
                        <MapPin className="h-3 w-3 opacity-40" />
                        {crop.district || 'Unassigned'}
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
                        {crop.status || "pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-8 text-right">
                      <div className="flex justify-end gap-2">
                        {crop.status !== 'verified' && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-full text-green-500 hover:bg-green-50 dark:hover:bg-green-500/10"
                            onClick={() => handleUpdateCropStatus(crop.id, 'verified')}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </Button>
                        )}
                        {crop.status !== 'invalid' && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-full text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-500/10"
                            onClick={() => handleUpdateCropStatus(crop.id, 'invalid')}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 rounded-full text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                          onClick={() => handleDeleteCrop(crop.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {farmerCrops.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center text-slate-400 dark:text-muted-foreground italic font-medium">
                      No listing records found for this farmer.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <div className="p-6 bg-slate-50/50 dark:bg-muted/50 border-t dark:border-border flex justify-end">
            <Button className="rounded-xl px-8" onClick={() => setViewingCropsForUser(null)}>Close Audit</Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  )
}
