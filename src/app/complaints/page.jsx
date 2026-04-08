
"use client";

import React, { useState } from "react";
import { collection, doc, addDoc, serverTimestamp, increment, deleteDoc, query, where, getDocs, updateDoc, writeBatch } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/index";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Bell,
  BellRing,
  CheckCircle2,
  ChevronRight,
  Loader2,
  MoreVertical,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  UserX,
  AlertTriangle,
  Info
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function ComplaintsPage() {
  const [view, setView] = useState("farmer");
  const firestore = useFirestore();
  const { toast } = useToast();

  const complaintsQuery = useMemoFirebase(() => collection(firestore, "complaints"), [firestore]);
  const { data: complaints, isLoading: isLoadingComplaints } = useCollection(complaintsQuery);

  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore]);
  const { data: users, isLoading: isLoadingUsers } = useCollection(usersQuery);

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore]);
  const { data: allCrops } = useCollection(cropsQuery);

  const isLoading = isLoadingComplaints || isLoadingUsers;

  const filteredComplaints = (complaints || []).filter((complaint) => {
    const reporterUserId = complaint.reporterId || complaint.userId;
    if (!reporterUserId) return true;
    const reporter = users?.find(
      (u) => u.id === reporterUserId || u.uid === reporterUserId
    );
    if (!reporter) return true;
    return reporter.role?.toLowerCase() === view.toLowerCase();
  });

  async function handleResolve(complaintId, actionTaken = "Resolved without action") {
    const complaintRef = doc(firestore, "complaints", complaintId);
    // Automatically delete the record upon resolution as requested
    await deleteDoc(complaintRef);
    toast({ 
      title: "Protocol Resolved", 
      description: `Action "${actionTaken}" processed. Record permanently removed from queue.` 
    });
  }

  async function handleWarn(userId) {
    if (!userId) return;
    try {
      await addDoc(collection(firestore, "notifications"), {
        userId: userId,
        message: "SYSTEM WARNING: Platform violation reported. High-priority account review in progress.",
        type: "warning",
        createdAt: serverTimestamp(),
        read: false
      });
      toast({ title: "Warning Dispatched", description: "Farmer has been notified of the protocol breach." });
    } catch (err) {
      console.error(err);
      toast({ title: "Warning Failed", variant: "destructive" });
    }
  }

  async function handleStrikeReporter(userId) {
    if (!userId) return;
    const userRef = doc(firestore, "users", userId);
    await updateDoc(userRef, { 
      strikes: increment(1),
      status: 'Under Review' 
    });
    toast({ title: "Strike Applied", description: "Consumer account struck for false reporting." });
  }

  async function handleNotify(userId, role, customMessage = null) {
    if (!userId) return;
    try {
      await addDoc(collection(firestore, "notifications"), {
        userId: userId,
        message: customMessage || `ADMIN DIRECTIVE: Official communication regarding your recently reported activity. Please review platform guidelines.`,
        type: "info",
        createdAt: serverTimestamp(),
        read: false
      });
      toast({ title: "Notification Sent", description: `Message dispatched to ${role}.` });
    } catch (err) {
      console.error(err);
      toast({ title: "Failed to notify", variant: "destructive" });
    }
  }

  async function handleStrikeUser(userId, role) {
    if (!userId) return;
    const userRef = doc(firestore, "users", userId);
    await updateDoc(userRef, { 
      strikes: increment(1),
      lastViolationAt: serverTimestamp()
    });
    toast({ 
      title: "Strike applied", 
      description: `Formal violation recorded for ${role}. Account status updated to monitor.` 
    });
  }

  async function handleCleanupResolved() {
    try {
      const q = query(collection(firestore, "complaints"), where("status", "==", "Resolved"));
      const snap = await getDocs(q);
      if (snap.empty) {
        toast({ title: "Queue Clean", description: "No legacy resolved complaints found." });
        return;
      }
      
      const batch = writeBatch(firestore);
      snap.docs.forEach(d => batch.delete(d.ref));
      await batch.commit();
      
      toast({ 
        title: "Clean Room Protocol", 
        description: `Successfully purged ${snap.size} resolved complaints from the history.` 
      });
    } catch (err) {
      console.error(err);
      toast({ title: "Cleanup Failed", variant: "destructive" });
    }
  }

  async function handleHideInventory(userId) {
    if (!userId) return;
    try {
      const cropsQ = query(collection(firestore, "crops"), where("farmerId", "==", userId));
      const cropsSnap = await getDocs(cropsQ);
      const cropProms = cropsSnap.docs.map(d => updateDoc(d.ref, { status: 'hidden' }));
      await Promise.all(cropProms);
      toast({ title: "Inventory Hidden", description: "All active crops for this farmer are now suppressed from the marketplace." });
    } catch (err) {
      console.error(err);
      toast({ title: "Failed to hide inventory", variant: "destructive" });
    }
  }

  async function handleCascadeHold(userId, role, currentStatus = 'Active') {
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
    } catch (err) {
      console.error("Status Cascade Error:", err);
      toast({ title: "Protocol Failure", variant: "destructive" });
    }
  }

  async function handleDeleteUser(userId) {
    if (!confirm("CRITICAL: This will permanently purge the farmer AND all active crop inventory. Proceed?")) return;

    try {
      await deleteDoc(doc(firestore, "users", userId));
      const cropsToRemove = (allCrops || []).filter((c) =>
        c.farmerId === userId && c.status?.toLowerCase() !== 'sold out'
      );
      const cropPromises = cropsToRemove.map(crop => deleteDoc(doc(firestore, "crops", crop.id)));
      await Promise.all(cropPromises);

      const complaintsToRemove = (complaints || []).filter((comp) =>
        comp.reportedId === userId || comp.reporterId === userId
      );
      const complaintPromises = complaintsToRemove.map(comp => deleteDoc(doc(firestore, "complaints", comp.id)));
      await Promise.all(complaintPromises);

      toast({
        title: "Recursive Purge Successful",
        description: `Farmer and ${cropsToRemove.length} inventory items removed.`
      });
    } catch (err) {
      console.error(err);
      toast({ title: "Purge Failed", variant: "destructive" });
    }
  }

  return (
    <main className="p-6 lg:p-10 space-y-10 animate-in fade-in duration-500">
      <Card className="border-none shadow-sm overflow-hidden bg-white dark:bg-card rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none">
        <CardHeader className="bg-slate-50/50 dark:bg-muted border-b dark:border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-4 bg-slate-50 dark:bg-muted/50 p-2 rounded-tr-xl rounded-bl-xl border dark:border-border shadow-inner">
                <Label
                  htmlFor="view-toggle"
                  className={cn(
                    "text-[10px] uppercase tracking-widest cursor-pointer transition-colors",
                    view === "farmer" ? "text-slate-900 dark:text-white font-black" : "text-slate-400 dark:text-muted-foreground/30 font-medium"
                  )}>
                  Farmers Complaint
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
                  Consumers Complaint
                </Label>
              </div>
              <Button 
                onClick={handleCleanupResolved}
                variant="outline" 
                size="sm"
                className="h-9 px-4 rounded-tr-xl rounded-bl-xl border-red-100 text-red-600 hover:bg-red-50 hover:text-red-700 font-bold text-[10px] uppercase tracking-widest transition-all gap-2"
              >
                <Trash2 className="h-3 w-3" /> Clear History
              </Button>
            </div>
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
                <TableRow className="dark:border-border text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground font-bold">
                  <TableHead className="px-6">Reporter Name</TableHead>
                  <TableHead>Target Name</TableHead>
                  <TableHead>Complaint Details</TableHead>
                  <TableHead>Date Filed</TableHead>
                  <TableHead className="px-6 text-right">Action Center</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredComplaints.length > 0 ? (
                  filteredComplaints.map((complaint) => {
                    const reporterUserId = complaint.reporterId || complaint.userId;
                    const reporter = users?.find((u) => u.id === reporterUserId || u.uid === reporterUserId);
                    const accusedUserId = complaint.reportedId || complaint.accusedId;
                    const accused = users?.find((u) => u.id === accusedUserId || u.uid === accusedUserId);
                    const createdAt = complaint.createdAt?.toDate ? complaint.createdAt.toDate().toLocaleDateString() : 'N/A';
                    
                    // Intelligent fallback for complaint details
                    const displaySubject = complaint.subject || complaint.title || complaint.reason || "Report Filed";
                    const displayDescription = complaint.description || complaint.message || complaint.complaint || complaint.details || "No specific details provided.";
                    
                    return (
                      <TableRow key={complaint.id} className="hover:bg-slate-50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0 grow">
                        <TableCell className="px-6 py-4 align-top">
                          <div className="font-bold text-slate-900 dark:text-foreground leading-tight">
                            {reporter ? (
                              (reporter.firstName || reporter.lastName) ? 
                              `${reporter.firstName || ''} ${reporter.lastName || ''}`.trim() : 
                              reporter.email
                            ) : "Unknown User"}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-medium mt-1">
                            {reporter?.email || "No email available"}
                          </div>
                        </TableCell>
                        
                        <TableCell className="py-4 align-top">
                          {accused ? (
                            <>
                              <div className="font-bold text-slate-900 dark:text-foreground leading-tight">
                                {(accused.firstName || accused.lastName) ? 
                                `${accused.firstName || ''} ${accused.lastName || ''}`.trim() : 
                                accused.email}
                              </div>
                              <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-medium mt-1">{accused?.email}</div>
                              <Badge variant="outline" className={cn("mt-1.5 text-[8px] h-4 uppercase font-black px-2", accused.status === 'Suspended' || accused.status === 'Inactive' || accused.status === 'on_hold' ? 'text-red-500 border-red-100 bg-red-50' : 'text-green-500 border-green-100')}>
                                {accused.status || 'Active'}
                              </Badge>
                            </>
                          ) : (
                            <span className="text-xs text-slate-400 italic">N/A</span>
                          )}
                        </TableCell>

                        <TableCell className="py-4 align-top max-w-md">
                          <p className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-1">{displaySubject}</p>
                          <p className="text-xs text-slate-600 dark:text-muted-foreground line-clamp-3">{displayDescription}</p>
                        </TableCell>

                        <TableCell className="py-4 align-top text-xs font-medium text-slate-500 italic">{createdAt}</TableCell>

                        <TableCell className="px-6 py-4 align-top text-right">
                          <div className="flex justify-end items-center gap-2">
                            {complaint.status !== 'Resolved' ? (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none gap-2 text-primary font-bold text-[10px] uppercase hover:bg-primary/10 transition-all border border-transparent hover:border-primary/20">
                                    Resolve <MoreVertical className="h-3 w-3" />
                                  </Button>
                                </DropdownMenuTrigger>
                                 <DropdownMenuContent align="end" className="w-64 rounded-tr-xl rounded-bl-xl border-slate-200 shadow-xl p-1">
                                  <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 p-3">Communication Hub</DropdownMenuLabel>
                                  <DropdownMenuItem onClick={() => handleNotify(reporterUserId, view === 'farmer' ? 'consumer' : 'farmer')} className="text-xs font-bold py-2.5 cursor-pointer flex items-center gap-3">
                                    <Bell className="h-4 w-4 text-blue-500" /> Notify Reporter
                                  </DropdownMenuItem>
                                  {accused && (
                                    <DropdownMenuItem onClick={() => handleNotify(accusedUserId, view === 'farmer' ? 'farmer' : 'consumer')} className="text-xs font-bold py-2.5 cursor-pointer flex items-center gap-3">
                                      <BellRing className="h-4 w-4 text-orange-500" /> Notify Target User
                                    </DropdownMenuItem>
                                  )}

                                  <DropdownMenuSeparator />
                                  <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 p-3">Enforcement Protocol</DropdownMenuLabel>
                                  
                                  <DropdownMenuItem onClick={() => handleResolve(complaint.id, "Standard Resolution")} className="text-xs font-bold py-2.5 cursor-pointer flex items-center gap-3 bg-slate-50/50">
                                    <CheckCircle2 className="h-4 w-4 text-green-500" /> Close & Resolved (No Action)
                                  </DropdownMenuItem>
                                  
                                  {accused && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem onClick={() => { handleCascadeHold(accused.id, view === 'farmer' ? 'farmer' : 'consumer', accused.status); handleResolve(complaint.id, "Target Held"); }} className="text-xs font-bold py-2.5 text-red-700 cursor-pointer flex items-center gap-3 bg-red-50/50">
                                        <UserX className="h-4 w-4" /> Hold Target Account
                                      </DropdownMenuItem>
                                    </>
                                  )}

                                  {view === 'farmer' && accused && (
                                    <>
                                      <DropdownMenuItem onClick={() => { handleWarn(accused.id); handleResolve(complaint.id, "Formally Warned"); }} className="text-xs font-bold py-2.5 text-orange-600 cursor-pointer flex items-center gap-3">
                                        <ShieldCheck className="h-4 w-4 animate-pulse" /> Send Warning Notification
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => { handleHideInventory(accused.id); handleResolve(complaint.id, "Inventory Hidden"); }} className="text-xs font-bold py-2.5 text-blue-700 cursor-pointer flex items-center gap-3">
                                        <ShieldCheck className="h-4 w-4" /> Suspend Inventory Only
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => { handleStrikeUser(accused.id, 'farmer'); handleResolve(complaint.id, "Account Struck"); }} className="text-xs font-bold py-2.5 text-orange-900 cursor-pointer flex items-center gap-3">
                                        <ShieldCheck className="h-4 w-4" /> Issue Formal Strike
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem onClick={() => { handleDeleteUser(accused.id); handleResolve(complaint.id, "Terminal Ban"); }} className="text-xs font-bold py-2.5 text-red-600 cursor-pointer flex items-center gap-3 hover:bg-red-600 hover:text-white transition-colors">
                                        <Trash2 className="h-4 w-4" /> Permanent Ban (Recursive Purge)
                                      </DropdownMenuItem>
                                    </>
                                  )}

                                  {view === 'consumer' && reporter && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem onClick={() => { handleCascadeHold(reporter.id, 'consumer', reporter.status); handleResolve(complaint.id, "Reporter Suspended"); }} className="text-xs font-bold py-2.5 text-red-700 cursor-pointer flex items-center gap-3 bg-red-50/50">
                                        <UserX className="h-4 w-4" /> Hold Reporter Account
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            ) : (
                              <div className="flex flex-col items-end pr-4">
                                <Badge variant="outline" className="text-[9px] font-black text-green-600 uppercase tracking-widest border-green-100 bg-green-50/30 px-2 h-5">
                                  Resolved
                                </Badge>
                                <span className="text-[8px] text-slate-400 font-medium uppercase tracking-tighter mt-1">
                                  Action: {complaint.resolutionAction || "Standard"}
                                </span>
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-48 text-center text-slate-400">
                      <div className="flex flex-col items-center gap-3">
                        <Info className="h-10 w-10 opacity-20" />
                        <p className="text-sm font-medium tracking-tight">Deployment: No active protocol incidents reported for {view}s.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}