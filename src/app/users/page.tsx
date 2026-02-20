
"use client"

import { useState } from "react"
import { collection, doc, deleteDoc } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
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
  Tractor, 
  ShoppingBasket,
  Loader2 
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

export default function UsersPage() {
  const [view, setView] = useState<"farmer" | "consumer">("farmer")
  const [searchTerm, setSearchTerm] = useState("")
  
  const firestore = useFirestore()
  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore])
  const { data: users, isLoading } = useCollection(usersQuery)

  const filteredUsers = (users || []).filter(u => {
    const roleMatch = u.role?.toLowerCase() === view
    const searchMatch = (u.firstName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) || 
                       (u.email?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    return roleMatch && searchMatch
  })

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

  return (
    <main className="p-6 lg:p-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">User Management</h2>
          <p className="text-slate-500 text-sm">Control center for marketplace participants.</p>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-full px-4 border shadow-inner">
            <Label htmlFor="view-toggle" className={`text-[10px] font-black uppercase tracking-widest ${view === 'farmer' ? 'text-primary' : 'text-slate-400'}`}>Farmers</Label>
            <Switch 
              id="view-toggle" 
              checked={view === "consumer"}
              onCheckedChange={(checked) => setView(checked ? "consumer" : "farmer")}
              className="data-[state=checked]:bg-blue-600"
            />
            <Label htmlFor="view-toggle" className={`text-[10px] font-black uppercase tracking-widest ${view === 'consumer' ? 'text-blue-600' : 'text-slate-400'}`}>Consumers</Label>
          </div>
          <Button className="rounded-full gap-2 px-6 shadow-sm">
            <Plus className="h-4 w-4" /> Add User
          </Button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input 
          placeholder={`Search ${view}s...`} 
          className="pl-9 bg-white rounded-full border-slate-200"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card className="border-none shadow-sm overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b">
          <div className="flex items-center gap-2">
            {view === "farmer" ? <Tractor className="h-5 w-5 text-green-600" /> : <ShoppingBasket className="h-5 w-5 text-blue-600" />}
            <CardTitle className="text-lg font-bold capitalize">{view} Directory</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="h-64 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary/30" />
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="px-6 font-bold text-[10px] uppercase tracking-widest text-slate-500">Identity</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500">Contact</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500">Status</TableHead>
                  <TableHead className="px-6 text-right font-bold text-[10px] uppercase tracking-widest text-slate-500">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id} className="hover:bg-slate-50 transition-colors border-b last:border-0">
                    <TableCell className="px-6">
                      <div className="font-bold text-slate-900">{user.firstName} {user.lastName}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">UID: {user.id.slice(0, 8)}</div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{user.email}</TableCell>
                    <TableCell>
                      <Badge className={user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'} variant="outline">
                        {user.status || 'Active'}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-slate-100">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 rounded-full text-red-400 hover:text-red-600 hover:bg-red-50"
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
                    <TableCell colSpan={4} className="h-48 text-center text-slate-400 italic">No {view}s found.</TableCell>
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
