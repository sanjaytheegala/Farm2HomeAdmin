"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { 
  UserPlus, 
  Tractor, 
  ShoppingBasket, 
  Search, 
  Eye, 
  Pencil,
  Filter
} from "lucide-react"

const users = [
  { id: 1, name: "John Doe", email: "john@example.com", role: "Farmer", status: "Active", avatar: "https://picsum.photos/seed/farmer1/100/100" },
  { id: 2, name: "Jane Smith", email: "jane@example.com", role: "Consumer", status: "Active", avatar: "https://picsum.photos/seed/consumer1/100/100" },
  { id: 3, name: "Robert Green", email: "robert@valley.com", role: "Farmer", status: "Inactive", avatar: "https://picsum.photos/seed/farmer2/100/100" },
  { id: 4, name: "Maria Garcia", email: "maria@fresh.com", role: "Consumer", status: "Active", avatar: "https://picsum.photos/seed/person1/100/100" },
  { id: 5, name: "Samuel Oak", email: "oak@pallett.com", role: "Farmer", status: "Active", avatar: "https://picsum.photos/seed/farmer3/100/100" },
  { id: 6, name: "Ash Ketchum", email: "ash@league.com", role: "Consumer", status: "Active", avatar: "https://picsum.photos/seed/person2/100/100" },
]

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          user.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || user.status.toLowerCase() === statusFilter.toLowerCase()
    return matchesSearch && matchesStatus
  })

  const farmers = filteredUsers.filter(user => user.role === "Farmer")
  const consumers = filteredUsers.filter(user => user.role === "Consumer")

  const UserTable = ({ data }: { data: typeof users }) => (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted/30 border-none">
          <TableHead className="w-[80px] rounded-l-lg">User</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right rounded-r-lg">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((user) => (
          <TableRow key={user.id} className="group hover:bg-primary/5 transition-all duration-200">
            <TableCell>
              <Avatar className="ring-2 ring-transparent group-hover:ring-primary/20 transition-all">
                <AvatarImage src={user.avatar} />
                <AvatarFallback>{user.name[0]}</AvatarFallback>
              </Avatar>
            </TableCell>
            <TableCell className="font-semibold">{user.name}</TableCell>
            <TableCell className="text-muted-foreground">{user.email}</TableCell>
            <TableCell>
              <Badge 
                variant={user.status === "Active" ? "default" : "secondary"}
                className={user.status === "Active" ? "bg-primary shadow-sm" : ""}
              >
                {user.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1.5">
                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary rounded-full transition-all">
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-accent/20 hover:text-accent-foreground rounded-full transition-all">
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
        {data.length === 0 && (
          <TableRow>
            <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
              <div className="flex flex-col items-center gap-2">
                <Search className="h-8 w-8 text-muted/50" />
                <p>No users found matching your search.</p>
              </div>
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )

  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between animate-in fade-in slide-in-from-top-4 duration-500">
        <div>
          <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">User Management</h2>
          <p className="text-muted-foreground">Oversee and manage the community of farmers and consumers.</p>
        </div>
        <Button className="gap-2 shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-6">
          <UserPlus className="h-4 w-4" /> Add New User
        </Button>
      </div>

      <Card className="p-1 shadow-md border-white/50 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search by name or email..." 
              className="pl-9 bg-muted/20 border-none focus-visible:ring-primary/50 transition-all rounded-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px] bg-muted/20 border-none focus:ring-primary/50 rounded-full">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Tabs defaultValue="farmers" className="space-y-4 px-4 pb-4">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-muted/30 p-1 rounded-full">
            <TabsTrigger value="farmers" className="gap-2 rounded-full transition-all duration-300">
              <Tractor className="h-4 w-4" /> Farmers ({farmers.length})
            </TabsTrigger>
            <TabsTrigger value="consumers" className="gap-2 rounded-full transition-all duration-300">
              <ShoppingBasket className="h-4 w-4" /> Consumers ({consumers.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="farmers" className="animate-in fade-in slide-in-from-left-4 duration-500 outline-none">
            <Card className="border-none shadow-none bg-transparent">
              <CardHeader className="px-0">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Tractor className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Registered Farmers</CardTitle>
                    <CardDescription>View and manage primary producers on the platform.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-0">
                <UserTable data={farmers} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="consumers" className="animate-in fade-in slide-in-from-right-4 duration-500 outline-none">
            <Card className="border-none shadow-none bg-transparent">
              <CardHeader className="px-0">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-secondary/10 rounded-lg">
                    <ShoppingBasket className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Registered Consumers</CardTitle>
                    <CardDescription>View and manage buyers and household customers.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-0">
                <UserTable data={consumers} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </Card>
    </main>
  )
}