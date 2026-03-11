
"use client"

import React, { useState } from "react"
import { collection, doc } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  AlertCircle, 
  MessageSquare, 
  Loader2, 
  Sparkles,
  ChevronRight,
  ShieldAlert,
  CheckCircle2
} from "lucide-react"
import { summarizeComplaints } from "@/ai/flows/summarize-complaints-flow"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export default function ComplaintsPage() {
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [summary, setSummary] = useState<any | null>(null)
  
  const firestore = useFirestore()
  const complaintsQuery = useMemoFirebase(() => collection(firestore, "complaints"), [firestore])
  const { data: complaints, isLoading } = useCollection(complaintsQuery)

  async function handleSummarize() {
    if (!complaints || complaints.length === 0) {
      toast({ title: "No Complaints", description: "There are no complaints to analyze at this time." })
      return
    }

    setIsSummarizing(true)
    try {
      const input = {
        complaints: complaints.map(c => ({ subject: c.subject, description: c.description }))
      }
      const result = await summarizeComplaints(input)
      setSummary(result)
      toast({ title: "AI Analysis Complete", description: "Identified priority issues and recurring themes." })
    } catch (err) {
      toast({ title: "AI Error", description: "Could not summarize complaints.", variant: "destructive" })
    } finally {
      setIsSummarizing(false)
    }
  }

  function handleResolve(complaintId: string) {
    const complaintRef = doc(firestore, "complaints", complaintId)
    updateDocumentNonBlocking(complaintRef, { status: "Resolved" })
    toast({ title: "Resolved", description: "Complaint marked as resolved in protocol." })
  }

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'critical': return 'bg-red-500 text-white'
      case 'high': return 'bg-orange-500 text-white'
      case 'medium': return 'bg-blue-500 text-white'
      default: return 'bg-slate-500 text-white'
    }
  }

  return (
    <main className="p-6 lg:p-10 space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">Priority Support Dashboard</h2>
          <p className="text-slate-500 dark:text-muted-foreground text-sm">AI-driven complaint classification and summarization.</p>
        </div>
        <Button 
          onClick={handleSummarize} 
          disabled={isSummarizing || !complaints?.length}
          className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6 h-12 shadow-xl shadow-slate-200 dark:shadow-none font-bold transition-all active:scale-95"
        >
          {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
          AI Priority Summary
        </Button>
      </div>

      {summary && (
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-1 border-none bg-[#7553f1]/5 dark:bg-[#7553f1]/10 rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none">
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase tracking-widest text-[#7553f1]">Recurring Themes</CardTitle>
            </CardHeader>
            <CardContent className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
              {summary.overall_summary}
            </CardContent>
          </Card>

          <div className="md:col-span-2 grid gap-4">
            {summary.priority_issues.map((issue: any, idx: number) => (
              <Card key={idx} className="border-none shadow-sm overflow-hidden group hover:shadow-md transition-all rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none">
                <div className="flex h-full">
                  <div className={cn("w-2 shrink-0", getPriorityColor(issue.priority))} />
                  <CardContent className="p-5 flex-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge className={cn("border-none text-[8px] font-black tracking-widest rounded-tr-md rounded-bl-md rounded-tl-none rounded-br-none", getPriorityColor(issue.priority))}>
                          {issue.priority}
                        </Badge>
                        <span className="font-bold text-slate-900 dark:text-white">{issue.subject}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-muted-foreground line-clamp-2">{issue.summary}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 dark:bg-muted p-2 rounded-tr-lg rounded-bl-lg rounded-tl-none rounded-br-none border dark:border-border shrink-0">
                      <ShieldAlert className="h-3.5 w-3.5 text-primary" />
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Action: {issue.action_recommended}</span>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Card className="border-none shadow-sm overflow-hidden bg-white dark:bg-card rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none">
        <CardHeader className="bg-slate-50/50 dark:bg-muted border-b dark:border-border">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-bold">Raw Complaint Log</CardTitle>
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
                  <TableHead className="px-6 font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Subject</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Description</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Status</TableHead>
                  <TableHead className="px-6 text-right font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {complaints?.map((complaint) => (
                  <TableRow key={complaint.id} className="hover:bg-slate-50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0">
                    <TableCell className="px-6">
                      <div className="font-bold text-slate-900 dark:text-foreground">{complaint.subject}</div>
                    </TableCell>
                    <TableCell className="max-w-md">
                      <p className="text-sm text-slate-600 dark:text-muted-foreground line-clamp-1">{complaint.description}</p>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("text-[10px] font-black uppercase rounded-tr-md rounded-bl-md rounded-tl-none rounded-br-none", complaint.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500')} variant="outline">
                        {complaint.status || 'Pending'}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 text-right">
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
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
