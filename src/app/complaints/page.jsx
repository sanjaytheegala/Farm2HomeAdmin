
"use client";

import React, { useState } from "react";
import { collection, doc } from "firebase/firestore";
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
  TableRow } from
"@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger } from
"@/components/ui/dropdown-menu";
import {
  Loader2,
  CheckCircle2,
  Info,
  MoreVertical,

  ShieldCheck,
  Trash2,
  UserX } from
"lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function ComplaintsPage() {
  const [view, setView] = useState("farmer");
  const firestore = useFirestore();

  const complaintsQuery = useMemoFirebase(() => collection(firestore, "complaints"), [firestore]);
  const { data: complaints, isLoading: isLoadingComplaints } = useCollection(complaintsQuery);

  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore]);
  const { data: users, isLoading: isLoadingUsers } = useCollection(usersQuery);

  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore]);
  const { data: allCrops } = useCollection(cropsQuery);

  const isLoading = isLoadingComplaints || isLoadingUsers;

  const filteredComplaints = (complaints || []).filter((complaint) => {
    // Support both reporterId and userId field names
    const reporterUserId = complaint.reporterId || complaint.userId;
    if (!reporterUserId) return true; // show complaints with no reporter ID attached
    const reporter = users?.find(
      (u) => u.id === reporterUserId || u.uid === reporterUserId
    );
    // If reporter not found yet (users still loading), show all; otherwise filter by role
    if (!reporter) return true;
    return reporter.role?.toLowerCase() === view.toLowerCase();
  });

  function handleResolve(complaintId) {
    const complaintRef = doc(firestore, "complaints", complaintId);
    updateDocumentNonBlocking(complaintRef, { status: "Resolved" });
    toast({ title: "Resolved", description: "Complaint marked as resolved in protocol." });
  }

  function handleUpdateUserStatus(userId, newStatus) {
    const userRef = doc(firestore, "users", userId);
    updateDocumentNonBlocking(userRef, { status: newStatus });
    toast({ title: "Protocol Updated", description: `User account set to ${newStatus}.` });
  }

  function handleDeleteUser(userId) {
    if (!confirm("Execute full account purge? This will remove the user and their active inventory.")) return;

    // 1. User Deletion
    const userRef = doc(firestore, "users", userId);
    deleteDocumentNonBlocking(userRef);

    // 2. Conditional Crop Cleanup (Preserve Sold out)
    const cropsToRemove = (allCrops || []).filter((c) =>
    c.farmerId === userId && c.status?.toLowerCase() !== 'sold out'
    );
    cropsToRemove.forEach((crop) => {
      deleteDocumentNonBlocking(doc(firestore, "crops", crop.id));
    });

    // 3. Complaint Management
    const complaintsToRemove = (complaints || []).filter((comp) =>
    comp.reportedId === userId || comp.reporterId === userId
    );
    complaintsToRemove.forEach((comp) => {
      deleteDocumentNonBlocking(doc(firestore, "complaints", comp.id));
    });

    toast({
      title: "Hard Purge Executed",
      description: `User and ${cropsToRemove.length} inventory items removed from protocol.`
    });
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
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ?
          <div className="h-64 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary/30" />
            </div> :

          <Table>
              <TableHeader className="bg-slate-50 dark:bg-muted">
                <TableRow className="dark:border-border text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                  <TableHead className="px-6 font-bold">User Name</TableHead>
                  <TableHead className="font-bold">Regarding</TableHead>
                  <TableHead className="font-bold">Details</TableHead>
                  <TableHead className="font-bold">Date</TableHead>
                  <TableHead className="px-6 text-right font-bold">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredComplaints.length > 0 ?
              filteredComplaints.map((complaint) => {
                const reporterUserId = complaint.reporterId || complaint.userId;
                const reporter = users?.find((u) => u.id === reporterUserId || u.uid === reporterUserId);
                const accusedUserId = complaint.reportedId || complaint.accusedId;
                const accused = users?.find((u) => u.id === accusedUserId || u.uid === accusedUserId);
                const createdAt = complaint.createdAt?.toDate ? complaint.createdAt.toDate().toLocaleDateString() : 'N/A';
                return (
                  <TableRow key={complaint.id} className="hover:bg-slate-50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0">
                        <TableCell className="px-6 py-4 align-top">
                          <div className="font-bold text-slate-900 dark:text-foreground">
                            {reporter ? `${reporter.firstName} ${reporter.lastName}` : "Unknown User"}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-medium">{reporter?.email || "No email available"}</div>
                        </TableCell>
                        <TableCell className="py-4 align-top">
                          {accused ?
                      <>
                              <div className="font-bold text-slate-900 dark:text-foreground">{`${accused.firstName} ${accused.lastName}`}</div>
                              <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-medium">{accused?.email}</div>
                              <Badge variant="outline" className={cn("mt-1 text-[8px] h-4 uppercase font-black", accused.status === 'Inactive' ? 'text-red-500 border-red-100' : 'text-green-500 border-green-100')}>
                                {accused.status || 'Active'}
                              </Badge>
                            </> :

                      <span className="text-xs text-slate-400 italic">N/A</span>
                      }
                        </TableCell>
                        <TableCell className="py-4 align-top max-w-md">
                          <p className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-1">{complaint.subject || "No Subject"}</p>
                          <p className="text-xs text-slate-600 dark:text-muted-foreground line-clamp-2">{complaint.description || "No description provided."}</p>
                        </TableCell>
                        <TableCell className="py-4 align-top text-xs font-medium text-slate-500">{createdAt}</TableCell>
                        <TableCell className="px-6 py-4 align-top text-right">
                          <div className="flex justify-end items-center gap-2">
                            {complaint.status !== 'Resolved' ?
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleResolve(complaint.id)}
                          className="h-8 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none gap-2 text-primary font-bold text-[10px] uppercase hover:bg-primary/10">
                          
                                Resolve <CheckCircle2 className="h-3 w-3" />
                              </Button> :

                        <span className="text-[10px] font-black text-green-600 uppercase tracking-widest pr-4">Resolved</span>
                        }

                            {accused &&
                        <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none border-slate-200 bg-card">
                                  <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 p-3">Account Protocol</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  {accused.status !== 'Inactive' ?
                            <DropdownMenuItem
                              onClick={() => handleUpdateUserStatus(accused.id, 'Inactive')}
                              className="text-xs font-bold gap-2 py-2.5 text-orange-600 hover:bg-orange-50 cursor-pointer">
                              
                                      <UserX className="h-3.5 w-3.5" /> Hold Account
                                    </DropdownMenuItem> :

                            <DropdownMenuItem
                              onClick={() => handleUpdateUserStatus(accused.id, 'Active')}
                              className="text-xs font-bold gap-2 py-2.5 text-green-600 hover:bg-green-50 cursor-pointer">
                              
                                      <ShieldCheck className="h-3.5 w-3.5" /> Reactivate Account
                                    </DropdownMenuItem>
                            }
                                  <DropdownMenuItem
                              onClick={() => handleDeleteUser(accused.id)}
                              className="text-xs font-bold gap-2 py-2.5 text-red-600 hover:bg-red-50 cursor-pointer">
                              
                                    <Trash2 className="h-3.5 w-3.5" /> Execute Purge
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                        }
                          </div>
                        </TableCell>
                      </TableRow>);

              }) :

              <TableRow>
                    <TableCell colSpan={5} className="h-48 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Info className="h-8 w-8 text-slate-300 dark:text-slate-700" />
                        <span className="text-sm font-medium text-slate-400 dark:text-slate-600">No {view} complaints currently on file.</span>
                      </div>
                    </TableCell>
                  </TableRow>
              }
              </TableBody>
            </Table>
          }
        </CardContent>
      </Card>
    </main>);

}