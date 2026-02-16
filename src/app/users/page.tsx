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
        <TableRow>
          <TableHead className="w-[80px]">User</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((user) => (
          <TableRow key={user.id}>
            <TableCell>
              <Avatar>
                <AvatarImage src={user.avatar} />
                <AvatarFallback>{user.name[0]}</AvatarFallback>
              </Avatar>
            </TableCell>
            <TableCell className="font-medium">{user.name}</TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell>
              <Badge variant={user.status === "Active" ? "default" : "secondary"}>
                {user.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="icon" className="h-8 w-8">
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8">
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
        {data.length === 0 && (
          <TableRow>
            <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
              No users found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )

  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">User Management</h2>
          <p className="text-muted-foreground">Oversee and manage the community of farmers and consumers.</p>
        </div>
        <Button className="gap-2">
          <UserPlus className="h-4 w-4" /> Add New User
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Search by name or email..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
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

      <Tabs defaultValue="farmers" className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="farmers" className="gap-2">
            <Tractor className="h-4 w-4" /> Farmers ({farmers.length})
          </TabsTrigger>
          <TabsTrigger value="consumers" className="gap-2">
            <ShoppingBasket className="h-4 w-4" /> Consumers ({consumers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="farmers">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Tractor className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle>Registered Farmers</CardTitle>
                  <CardDescription>View and manage primary producers on the platform.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <UserTable data={farmers} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="consumers">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShoppingBasket className="h-5 w-5 text-secondary" />
                <div>
                  <CardTitle>Registered Consumers</CardTitle>
                  <CardDescription>View and manage buyers and household customers.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <UserTable data={consumers} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  )
}
