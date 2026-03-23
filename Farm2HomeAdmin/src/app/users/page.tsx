
"use client"

import React, { useState, use } from "react"
import { collection, doc, serverTimestamp } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { 
  Plus, 
  Search, 
  Trash2, 
  Loader2,
  ShieldCheck,
  ShieldAlert,
  MapPin,
  XCircle,
  ArrowLeft,
  CheckCircle2,
  Pencil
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"


export default function UsersPage({ 
  params: paramsPromise, 
  searchParams: searchParamsPromise 
}: { 
  params: Promise<any>; 
  searchParams: Promise<any> 
}) {
  const params = use(paramsPromise);
  const searchParams = use(searchParamsPromise);
  const initialRole = searchParams.role === "consumer" ? "consumer" : "farmer";

  const [view, setView] = useState<"farmer" | "consumer">(initialRole)
  const [searchTerm, setSearchTerm] = useState("")
  const [editingUser, setEditingUser] = useState<any | null>(null)
  const [viewingCropsForUser, setViewingCropsForUser] = useState<any | null>(null)
  const [isAddingUser, setIsAddingUser] = useState(false)
  const [newUser, setNewUser] = useState({ firstName: "", lastName: "", email: "", role: initialRole })
  
  const firestore = useFirestore()
  
  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore])
  const { data: users, isLoading } = useCollection(usersQuery)

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const { data: allCrops } = useCollection(cropsQuery)

  const complaintsQuery = useMemoFirebase(() => collection(firestore, "complaints"), [firestore])
  const { data: allComplaints } = useCollection(complaintsQuery)

  const filteredUsers = (users || []).filter(u => {
    const roleMatch = u.role?.toLowerCase() === view
    const searchMatch = (u.firstName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) || 
                       (u.lastName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
                       (u.email?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    return roleMatch && searchMatch
  })

  const farmerCrops = allCrops?.filter(c => c.farmerId === viewingCropsForUser?.id) || []

  function handleCreateUser() {
    if (!newUser.firstName || !newUser.email) {
      toast({ title: "Validation Error", description: "Required fields missing.", variant: "destructive" })
      return
    }

    addDocumentNonBlocking(collection(firestore, "users"), {
      ...newUser,
      status: "Active",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })

    setNewUser({ firstName: "", lastName: "", email: "", role: view })
    setIsAddingUser(false)
    toast({ title: "User Protocol Initialized", description: "New participant added to database." })
  }

  function handleDelete(userId: string) {
    if (!userId) return;
    
    // 1. User Deletion: Hard-delete the primary user document
    const userRef = doc(firestore, "users", userId);
    deleteDocumentNonBlocking(userRef);
    
    // 2. Conditional Crop Cleanup: Delete all crops EXCEPT those where status == 'Sold out'
    const cropsToRemove = (allCrops || []).filter(c => 
      c.farmerId === userId && c.status?.toLowerCase() !== 'sold out'
    );
    cropsToRemove.forEach(crop => {
      deleteDocumentNonBlocking(doc(firestore, "crops", crop.id));
    });

    // 3. Complaint Management: Delete all active complaints filed by or against this user
    const complaintsToRemove = (allComplaints || []).filter(comp => comp.userId === userId);
    complaintsToRemove.forEach(complaint => {
      deleteDocumentNonBlocking(doc(firestore, "complaints", complaint.id));
    });

    toast({ 
      title: "Deletion Protocol Executed", 
      description: `User purged. ${cropsToRemove.length} crops and ${complaintsToRemove.length} complaints processed.` 
    });
  }

  function handleUpdateStatus(userId: string, newStatus: string) {
    const userRef = doc(firestore, "users", userId)
    updateDocumentNonBlocking(userRef, { status: newStatus })
    toast({ title: "Status Updated", description: `Account is now ${newStatus}.` })
    setEditingUser(null)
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
      toast({ title: "Listing Removed", description: "Inventory item deleted." });
    }
  };

  return (
    <main className="p-6 lg:p-10 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">User Management</h2>
          <p className="text-slate-500 dark:text-muted-foreground text-sm">Control center for marketplace participants.</p>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 bg-slate-50 dark:bg-muted/50 p-2 rounded-tr-xl rounded-bl-xl border dark:border-border shadow-inner">
            <Label 
              htmlFor="view-toggle" 
              className={cn(
                "text-[10px] uppercase tracking-widest cursor-pointer transition-colors",
                view === "farmer" ? "text-slate-900 dark:text-white font-black" : "text-slate-400 dark:text-muted-foreground/30 font-medium"
              )}
            >
              Farmers
            </Label>
            
            <Switch 
              id="view-toggle" 
              checked={view === "consumer"}
              onCheckedChange={(checked) => setView(checked ? "consumer" : "farmer")}
              className="bg-slate-200/50 dark:bg-slate-800/50 data-[state=checked]:bg-slate-200/50 data-[state=unchecked]:bg-slate-200/50 dark:data-[state=checked]:bg-slate-800/50 dark:data-[state=unchecked]:bg-slate-800/50 [&_span]:bg-slate-900 dark:[&_span]:bg-white border-none shadow-sm"
            />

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
          <Button 
            onClick={() => setIsAddingUser(true)}
            className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none gap-2 px-6 shadow-none dark:bg-primary dark:text-white font-bold h-11 active:scale-95 transition-all"
          >
            <Plus className="h-4 w-4" /> Add User
          </Button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-muted-foreground" />
        <Input 
          placeholder={`Search ${view}s...`} 
          className="pl-9 bg-white dark:bg-card rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none border-slate-200 dark:border-border h-11"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card className="border-none shadow-none overflow-hidden bg-white dark:bg-card rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none">
        <CardHeader className="bg-slate-50/50 dark:bg-muted border-b dark:border-border">
          <CardTitle className="text-lg font-bold capitalize text-slate-900 dark:text-foreground">{view} Directory</CardTitle>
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
                  <TableHead className="px-6 font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Account Information</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Status</TableHead>
                  <TableHead className="px-6 text-right font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((participant) => (
                  <TableRow key={participant.id} className="hover:bg-slate-50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0">
                    <TableCell className="px-6">
                      <div className="font-bold text-slate-900 dark:text-foreground">{participant.firstName} {participant.lastName}</div>
                      <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-medium">{participant.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("text-[10px] font-black uppercase tracking-widest rounded-tr-lg rounded-bl-lg rounded-tl-none rounded-br-none", participant.status === 'Active' ? 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-[#4ade80]' : 'bg-slate-100 text-slate-500 dark:bg-muted dark:text-muted-foreground')} variant="outline">
                        {participant.status || 'Active'}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-9 w-9 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none hover:bg-slate-100 dark:hover:bg-sidebar-accent transition-all active:scale-90"
                          onClick={() => setEditingUser(participant)}
                        >
                          <Pencil className="h-4 w-4 text-slate-600 dark:text-sidebar-foreground" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-9 w-9 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all active:scale-90"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the user profile, associated active crops (excluding 'sold out'), and all complaints. Transaction history is preserved.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(participant.id)}>Confirm Cleanup</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredUsers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="h-48 text-center text-slate-400 dark:text-muted-foreground italic">No {view}s found.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isAddingUser} onOpenChange={setIsAddingUser}>
        <DialogContent className="rounded-tr-[3rem] rounded-bl-[3rem] rounded-tl-none rounded-br-none sm:max-w-[480px] p-0 overflow-hidden border-none shadow-none bg-white dark:bg-card">
          <DialogHeader className="p-8 bg-slate-50/50 dark:bg-muted/50 border-b dark:border-border">
            <DialogTitle className="text-xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Provision Account</DialogTitle>
          </DialogHeader>
          <div className="p-8 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">First Name</Label>
                <Input value={newUser.firstName} onChange={e => setNewUser({...newUser, firstName: e.target.value})} className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none h-11" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Last Name</Label>
                <Input value={newUser.lastName} onChange={e => setNewUser({...newUser, lastName: e.target.value})} className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none h-11" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email Address</Label>
              <Input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none h-11" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Default Role</Label>
              <Select value={newUser.role} onValueChange={(val: any) => setNewUser({...newUser, role: val})}>
                <SelectTrigger className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none h-11">
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="farmer">Farmer</SelectItem>
                  <SelectItem value="consumer">Consumer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleCreateUser} className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none mt-4 shadow-none active:scale-95 transition-all">
              Initialize Protocol
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent className="rounded-tr-[3rem] rounded-bl-[3rem] rounded-tl-none rounded-br-none sm:max-w-[480px] p-0 overflow-hidden border-none shadow-none bg-white dark:bg-card">
          <DialogHeader className="p-8 bg-slate-50/50 dark:bg-muted/50 border-b dark:border-border">
            <DialogTitle className="text-xl font-black tracking-tight uppercase text-slate-400">Admin Control Center</DialogTitle>
          </DialogHeader>
          {editingUser && (
            <div className="p-8 space-y-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-12 w-12 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none bg-primary/10 flex items-center justify-center text-primary font-black text-lg">
                  {editingUser.firstName?.[0]}{editingUser.lastName?.[0]}
                </div>
                <div className="space-y-0.5">
                  <p className="font-bold text-slate-900 dark:text-foreground leading-none">{editingUser.firstName} {editingUser.lastName}</p>
                  <p className="text-xs text-slate-500 font-medium">{editingUser.email}</p>
                </div>
                <Badge className="ml-auto bg-green-500/10 text-green-600 border-none font-bold uppercase text-[9px] tracking-widest rounded-tr-lg rounded-bl-lg rounded-tl-none rounded-br-none">{editingUser.status || 'Active'}</Badge>
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  variant="outline" 
                  className="h-12 justify-start px-6 gap-4 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none border-slate-100 hover:border-primary/30 hover:bg-primary/5 transition-all group"
                  onClick={() => handleUpdateStatus(editingUser.id, 'Active')}
                >
                  <ShieldCheck className="h-5 w-5 text-green-500 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-muted-foreground">Authorize Access</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-12 justify-start px-6 gap-4 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none border-slate-100 hover:border-red-100 hover:bg-red-50/50 transition-all group"
                  onClick={() => handleUpdateStatus(editingUser.id, 'Inactive')}
                >
                  <ShieldAlert className="h-5 w-5 text-red-500 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-muted-foreground">Hold Access</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-12 justify-start px-6 gap-4 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none border-slate-100 group transition-all active:scale-95"
                  onClick={() => {
                    setViewingCropsForUser(editingUser);
                    setEditingUser(null);
                  }}
                >
                  <Pencil className="h-5 w-5 text-blue-600 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-muted-foreground">View Listings</span>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewingCropsForUser} onOpenChange={(open) => !open && setViewingCropsForUser(null)}>
        <DialogContent className="rounded-tr-[3rem] rounded-bl-[3rem] rounded-tl-none rounded-br-none sm:max-w-[900px] p-0 overflow-hidden border-none shadow-none bg-white dark:bg-card">
          <DialogHeader className="p-8 bg-slate-50/50 dark:bg-muted/50 border-b dark:border-border flex-row items-center gap-4 space-y-0">
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full h-10 w-10 text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-500/10"
              onClick={() => {
                setEditingUser(viewingCropsForUser);
                setViewingCropsForUser(null);
              }}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <DialogTitle className="text-xl font-black tracking-tight uppercase text-slate-900 dark:text-white">Farmer Inventory Audit</DialogTitle>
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
                        className={cn("text-[10px] uppercase font-black px-2.5 py-0.5 border-none rounded-tr-lg rounded-bl-lg rounded-tl-none rounded-br-none", 
                          crop.status === "available" ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-[#4ade80]" : 
                          crop.status === "invalid" ? "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400" : 
                          "bg-slate-100 text-slate-500 dark:bg-sidebar-accent dark:text-sidebar-foreground"
                        )}
                      >
                        {crop.status || "pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-8 text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className={cn(
                            "h-10 w-10 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none transition-all active:scale-90",
                            crop.status === 'invalid' 
                              ? "text-green-500 hover:bg-green-50 dark:hover:bg-green-500/10" 
                              : "text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-500/10"
                          )}
                          onClick={() => handleUpdateCropStatus(crop.id, crop.status === 'invalid' ? 'available' : 'invalid')}
                        >
                          {crop.status === 'invalid' ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-10 w-10 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all active:scale-90"
                          onClick={() => handleDeleteCrop(crop.id)}
                        >
                          <Trash2 className="h-6 w-6" />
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
        </DialogContent>
      </Dialog>
    </main>
  )
}
