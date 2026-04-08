
"use client";

import React, { useState, use } from "react";
import { collection, doc, serverTimestamp, deleteDoc, query, where, getDocs, updateDoc, increment } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/index";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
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
  Pencil } from
"lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle } from
"@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";


export default function UsersPage({
  params: paramsPromise,
  searchParams: searchParamsPromise
}) {
  const params = use(paramsPromise);
  const searchParams = use(searchParamsPromise);
  const initialRole = searchParams.role === "consumer" ? "consumer" : "farmer";

  const [view, setView] = useState(initialRole);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [viewingCropsForUser, setViewingCropsForUser] = useState(null);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUser, setNewUser] = useState({ firstName: "", lastName: "", email: "", role: initialRole });

  const firestore = useFirestore();
  const { toast } = useToast();

  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore]);
  const { data: users, isLoading } = useCollection(usersQuery);

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore]);
  const { data: allCrops } = useCollection(cropsQuery);

  const complaintsQuery = useMemoFirebase(() => collection(firestore, "complaints"), [firestore]);
  const { data: allComplaints } = useCollection(complaintsQuery);

  const filteredUsers = (users || []).filter((u) => {
    const roleMatch = u.role?.toLowerCase() === view;
    const searchMatch = (u.firstName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
    (u.lastName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
    (u.email?.toLowerCase() || "").includes(searchTerm.toLowerCase());
    return roleMatch && searchMatch;
  });

  const farmerCrops = allCrops?.filter((c) => c.farmerId === viewingCropsForUser?.id) || [];

  function handleCreateUser() {
    if (!newUser.firstName || !newUser.email) {
      toast({ title: "Validation Error", description: "Required fields missing.", variant: "destructive" });
      return;
    }

    addDocumentNonBlocking(collection(firestore, "users"), {
      ...newUser,
      status: "Active",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    setNewUser({ firstName: "", lastName: "", email: "", role: view });
    setIsAddingUser(false);
    toast({ title: "User Protocol Initialized", description: "New participant added to database." });
  }

  async function handleDelete(userId) {
    if (!userId) return;

    try {
      await deleteDoc(doc(firestore, "users", userId));
      const cropsToRemove = (allCrops || []).filter((c) =>
        c.farmerId === userId && c.status?.toLowerCase() !== 'sold out'
      );
      const cropPromises = cropsToRemove.map(crop => deleteDoc(doc(firestore, "crops", crop.id)));

      const complaintsToRemove = (allComplaints || []).filter((comp) => 
        comp.userId === userId || 
        comp.reporterId === userId || 
        comp.reportedId === userId || 
        comp.accusedId === userId
      );
      const complaintPromises = complaintsToRemove.map(complaint => deleteDoc(doc(firestore, "complaints", complaint.id)));

      await Promise.all([...cropPromises, ...complaintPromises]);

      toast({
        title: "Database Purge Successful",
        description: `User permanently removed. ${cropsToRemove.length} crops and ${complaintsToRemove.length} complaints purged.`,
        variant: "default"
      });
    } catch (err) {
      console.error("Critical Deletion Error:", err);
      toast({ title: "Purge Failed", variant: "destructive" });
    }
  }

  async function handleUpdateStatus(userId, currentStatus, role) {
    const isHold = currentStatus === 'on_hold';
    const newStatus = isHold ? 'Active' : 'on_hold';
    const userRef = doc(firestore, "users", userId);
    
    try {
      toast({ title: isHold ? "Authorizing Access..." : "Holding Access...", description: `Applying cascading protocol for ${role}...` });
      
      await updateDoc(userRef, { 
        status: newStatus,
        updatedAt: serverTimestamp()
      });

      if (role === 'farmer') {
        const cropsQ = query(collection(firestore, "crops"), where("farmerId", "==", userId));
        const cropsSnap = await getDocs(cropsQ);
        const cropProms = cropsSnap.docs.map(d => updateDoc(d.ref, { status: isHold ? 'available' : 'hidden' }));

        const toolsQ = query(collection(firestore, "resource_tools"), where("ownerId", "==", userId));
        const toolsSnap = await getDocs(toolsQ);
        const toolProms = toolsSnap.docs.map(d => updateDoc(d.ref, { active: isHold }));

        await Promise.all([...cropProms, ...toolProms]);
      } else if (role === 'consumer') {
        const demandsQ = query(collection(firestore, "market_demands"), where("consumerId", "==", userId));
        const demandsSnap = await getDocs(demandsQ);
        const demandProms = demandsSnap.docs.map(d => updateDoc(d.ref, { status: isHold ? 'open' : 'suspended' }));
        await Promise.all(demandProms);
      }

      toast({ 
        title: !isHold ? "Protocol: Account Held" : "Protocol: Access Restored", 
        description: `Visibility and account status updated for ${role}.` 
      });
      setEditingUser(null);
    } catch (err) {
      console.error("Status Cascade Error:", err);
      toast({ title: "Protocol Failure", description: "Could not apply cascading updates.", variant: "destructive" });
    }
  }

  const handleUpdateCropStatus = (cropId, status) => {
    const cropRef = doc(firestore, "crops", cropId);
    updateDocumentNonBlocking(cropRef, { status });
    toast({ title: "Status Updated", description: `Crop marked as ${status}.` });
  };

  const handleDeleteCrop = (cropId) => {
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
          <Button
            onClick={() => setIsAddingUser(true)}
            className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none gap-2 px-6 shadow-none dark:bg-primary dark:text-white font-bold h-11 active:scale-95 transition-all outline-none">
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
          onChange={(e) => setSearchTerm(e.target.value)} />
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
              <TableHeader className="bg-slate-50 dark:bg-muted font-bold">
                <TableRow className="dark:border-border">
                  <TableHead className="px-6 text-[10px] uppercase tracking-widest text-slate-500">Account Info</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-widest text-slate-500">Platform Status</TableHead>
                  <TableHead className="px-6 text-right text-[10px] uppercase tracking-widest text-slate-500">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((participant) => (
                  <TableRow key={participant.id} className="hover:bg-slate-50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0 grow">
                    <TableCell className="px-6 py-4">
                      <div className="font-bold text-slate-900 dark:text-foreground">{participant.firstName} {participant.lastName}</div>
                      <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-medium">{participant.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn(
                        "text-[10px] font-black uppercase tracking-widest rounded-tr-lg rounded-bl-lg rounded-tl-none rounded-br-none px-2.5", 
                        participant.status === 'Active' ? 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-[#4ade80]' : 
                        participant.status === 'on_hold' ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400' :
                        'bg-slate-100 text-slate-500 dark:bg-muted dark:text-muted-foreground'
                      )} variant="outline">
                        {participant.status || 'Active'}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none hover:bg-slate-100 dark:hover:bg-sidebar-accent transition-all active:scale-90"
                          onClick={() => setEditingUser(participant)}>
                          <Pencil className="h-4 w-4 text-slate-600 dark:text-sidebar-foreground" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all active:scale-90">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-tr-3xl rounded-bl-3xl border-none">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Execute Database Purge?</AlertDialogTitle>
                              <AlertDialogDescription>
                                CRITICAL: This will permanently remove the user and active crops. Transactions and 'sold out' items are preserved for auditing.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Abort</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(participant.id)} className="bg-red-600 hover:bg-red-700">Confirm Purge</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isAddingUser} onOpenChange={setIsAddingUser}>
        <DialogContent className="rounded-tr-[3rem] rounded-bl-[3rem] rounded-tl-none rounded-br-none sm:max-w-[480px] p-0 overflow-hidden border-none shadow-none bg-white dark:bg-card">
          <DialogHeader className="p-8 bg-slate-50/50 dark:bg-muted/50 border-b">
            <DialogTitle className="text-xl font-black uppercase text-slate-900">Provision Account</DialogTitle>
          </DialogHeader>
          <div className="p-8 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-400">First Name</Label>
                <Input value={newUser.firstName} onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })} className="rounded-tr-xl rounded-bl-xl h-11" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-400">Last Name</Label>
                <Input value={newUser.lastName} onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })} className="rounded-tr-xl rounded-bl-xl h-11" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-400">Email</Label>
              <Input type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="rounded-tr-xl rounded-bl-xl h-11" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-400">Role</Label>
              <Select value={newUser.role} onValueChange={(val) => setNewUser({ ...newUser, role: val })}>
                <SelectTrigger className="rounded-tr-xl rounded-bl-xl h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="farmer">Farmer</SelectItem>
                  <SelectItem value="consumer">Consumer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleCreateUser} className="w-full h-12 bg-slate-900 text-white font-bold rounded-tr-xl rounded-bl-xl mt-4">
              Authorize Account
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent className="rounded-tr-[3rem] rounded-bl-[3rem] rounded-tl-none rounded-br-none sm:max-w-[480px] p-0 overflow-hidden border-none shadow-none bg-white dark:bg-card">
          <DialogHeader className="p-8 bg-slate-50/50 dark:bg-muted/50 border-b">
            <DialogTitle className="text-xl font-black uppercase text-slate-400 italic">Moderation Terminal</DialogTitle>
          </DialogHeader>
          {editingUser && (
            <div className="p-8 space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-tr-2xl rounded-bl-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-xl">
                  {editingUser.firstName?.[0]}{editingUser.lastName?.[0]}
                </div>
                <div className="space-y-0.5">
                  <p className="font-bold text-slate-900 leading-none">{editingUser.firstName} {editingUser.lastName}</p>
                  <p className="text-xs text-slate-500 font-medium">{editingUser.email}</p>
                </div>
                <Badge className="ml-auto bg-green-500/10 text-green-600 border-none font-bold uppercase text-[9px] tracking-widest rounded-tr-lg rounded-bl-lg">
                  {editingUser.status || 'Active'}
                </Badge>
              </div>

              <div className="flex flex-col gap-3">
                {editingUser.status === 'on_hold' ? (
                  <Button
                    variant="outline"
                    className="h-12 justify-start px-6 gap-4 rounded-tr-xl rounded-bl-xl border-slate-100 hover:border-green-100 hover:bg-green-50/50 transition-all group"
                    onClick={() => handleUpdateStatus(editingUser.id, editingUser.status, editingUser.role)}>
                    <ShieldCheck className="h-5 w-5 text-green-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Restore Access (Un-Hold)</span>
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    className="h-12 justify-start px-6 gap-4 rounded-tr-xl rounded-bl-xl border-slate-100 hover:border-red-100 hover:bg-red-50/50 transition-all group"
                    onClick={() => handleUpdateStatus(editingUser.id, editingUser.status, editingUser.role)}>
                    <ShieldAlert className="h-5 w-5 text-red-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Hold Access (Global Hide)</span>
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  className="h-12 justify-start px-6 gap-4 rounded-tr-xl rounded-bl-xl border-slate-100 group transition-all"
                  onClick={() => {
                    setViewingCropsForUser(editingUser);
                    setEditingUser(null);
                  }}>
                  <Pencil className="h-5 w-5 text-blue-600 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Audit Active Inventory</span>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewingCropsForUser} onOpenChange={(open) => !open && setViewingCropsForUser(null)}>
        <DialogContent className="rounded-tr-[3rem] rounded-bl-[3rem] rounded-tl-none rounded-br-none sm:max-w-[900px] p-0 overflow-hidden border-none shadow-none bg-white dark:bg-card">
          <DialogHeader className="p-8 bg-slate-50/50 dark:bg-muted/50 border-b flex-row items-center gap-4 space-y-0">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full h-10 w-10 text-orange-500 hover:bg-orange-50"
              onClick={() => {
                setEditingUser(viewingCropsForUser);
                setViewingCropsForUser(null);
              }}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <DialogTitle className="text-xl font-black uppercase text-slate-900">Platform Inventory Audit</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto">
            <Table>
              <TableHeader className="bg-slate-50 sticky top-0 z-10">
                <TableRow>
                  <TableHead className="px-8 font-bold text-[10px] uppercase text-slate-500">Item Name</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase text-slate-500">Pricing</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase text-slate-500">Stock</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase text-slate-500">Location</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase text-slate-500">Status</TableHead>
                  <TableHead className="px-8 font-bold text-[10px] uppercase text-slate-500 text-right">Moderation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {farmerCrops.map((crop) => (
                  <TableRow key={crop.id} className="hover:bg-slate-50 border-b last:border-0 grow">
                    <TableCell className="px-8 py-4 font-bold text-slate-900">{crop.cropName}</TableCell>
                    <TableCell className="text-sm font-bold text-slate-800">₹{crop.price}/{crop.unit || 'kg'}</TableCell>
                    <TableCell className="text-sm font-bold text-slate-600">{crop.quantity}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase">
                        <MapPin className="h-3 w-3 opacity-40" />
                        {crop.district || 'Unassigned'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn(
                        "text-[10px] uppercase font-black px-2.5 py-0.5 border-none rounded-tr-lg rounded-bl-lg",
                        crop.status === "available" ? "bg-green-100 text-green-700" :
                        crop.status === "hidden" ? "bg-orange-100 text-orange-700" :
                        "bg-slate-100 text-slate-500"
                      )}>
                        {crop.status || "pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-8 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn(
                            "h-10 w-10 rounded-tr-xl rounded-bl-xl transition-all",
                            crop.status === 'hidden' ? "text-green-500 hover:bg-green-50" : "text-orange-500 hover:bg-orange-50"
                          )}
                          onClick={() => handleUpdateCropStatus(crop.id, crop.status === 'hidden' ? 'available' : 'hidden')}>
                          {crop.status === 'hidden' ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 rounded-tr-xl rounded-bl-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-all"
                          onClick={() => handleDeleteCrop(crop.id)}>
                          <Trash2 className="h-6 w-6" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}