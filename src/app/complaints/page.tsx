
"use client"

import React, { useState } from "react"
import { collection, doc } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  MessageSquare, 
  Loader2, 
  CheckCircle2, 
  Info
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export default function ComplaintsPage() {
  const [view, setView] = useState<"farmer" | "consumer">("farmer")
  const firestore = useFirestore()
  
  const complaintsQuery = useMemoFirebase(() => collection(firestore, "complaints"), [firestore])
  const { data: complaints, isLoading: isLoadingComplaints } = useCollection(complaintsQuery)

  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore])
  const { data: users, isLoading: isLoadingUsers } = useCollection(usersQuery)

  const isLoading = isLoadingComplaints || isLoadingUsers;

  const filteredComplaints = (complaints || []).filter(complaint => {
    const reporter = users?.find(u => u.id === complaint.reporterId);
    return reporter?.role?.toLowerCase() === view;
  })

  function handleResolve(complaintId: string) {
    const complaintRef = doc(firestore, "complaints", complaintId)
    updateDocumentNonBlocking(complaintRef, { status: "Resolved" })
    toast({ title: "Resolved", description: "Complaint marked as resolved in protocol." })
  }

  return (
    <main className="p-6 lg:p-10 space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">Support Tickets</h2>
          <p className="text-slate-500 dark:text-muted-foreground text-sm">Manage and resolve marketplace participant issues.</p>
        </div>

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
      </div>

      <Card className="border-none shadow-sm overflow-hidden bg-white dark:bg-card rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none">
        <CardHeader className="bg-slate-50/50 dark:bg-muted border-b dark:border-border">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-bold capitalize">{view} Complaints</CardTitle>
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
                <TableRow className="dark:border-border text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                  <TableHead className="px-6 font-bold">Filed By</TableHead>
                  <TableHead className="font-bold">Regarding</TableHead>
                  <TableHead className="font-bold">Details</TableHead>
                  <TableHead className="font-bold">Date</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                  <TableHead className="px-6 text-right font-bold">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredComplaints.length > 0 ? (
                  filteredComplaints.map((complaint) => {
                    const reporter = users?.find(u => u.id === complaint.reporterId);
                    const accused = users?.find(u => u.id === complaint.reportedId);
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
                          {accused ? (
                            <>
                              <div className="font-bold text-slate-900 dark:text-foreground">{`${accused.firstName} ${accused.lastName}`}</div>
                              <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-medium">{accused?.email}</div>
                            </>
                          ) : (
                            <span className="text-xs text-slate-400 italic">N/A</span>
                          )}
                        </TableCell>
                        <TableCell className="py-4 align-top max-w-md">
                          <p className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-1">{complaint.subject || "No Subject"}</p>
                          <p className="text-xs text-slate-600 dark:text-muted-foreground line-clamp-2">{complaint.description || "No description provided."}</p>
                        </TableCell>
                        <TableCell className="py-4 align-top text-xs font-medium text-slate-500">{createdAt}</TableCell>
                        <TableCell className="py-4 align-top">
                          <Badge className={cn("text-[10px] font-black uppercase rounded-tr-md rounded-bl-md rounded-tl-none rounded-br-none", complaint.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500')} variant="outline">
                            {complaint.status || 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4 align-top text-right">
                          {complaint.status !== 'Resolved' ? (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleResolve(complaint.id)}
                              className="h-8 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none gap-2 text-primary font-bold text-[10px] uppercase hover:bg-primary/10"
                            >
                              Resolve <CheckCircle2 className="h-3 w-3" />
                            </Button>
                          ) : (
                            <span className="text-[10px] font-black text-green-600 uppercase tracking-widest pr-4">Resolved</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Info className="h-8 w-8 text-slate-300 dark:text-slate-700" />
                        <span className="text-sm font-medium text-slate-400 dark:text-slate-600">No {view} complaints currently on file.</span>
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
  )
}
