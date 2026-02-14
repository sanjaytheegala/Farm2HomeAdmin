
"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreVertical, UserPlus } from "lucide-react"

const users = [
  { id: 1, name: "John Doe", email: "john@example.com", role: "Farmer", status: "Active", avatar: "https://picsum.photos/seed/farmer1/100/100" },
  { id: 2, name: "Jane Smith", email: "jane@example.com", role: "Consumer", status: "Active", avatar: "https://picsum.photos/seed/consumer1/100/100" },
  { id: 3, name: "Robert Green", email: "robert@valley.com", role: "Farmer", status: "Inactive", avatar: "https://picsum.photos/seed/farmer2/100/100" },
  { id: 4, name: "Maria Garcia", email: "maria@fresh.com", role: "Consumer", status: "Active", avatar: "https://picsum.photos/seed/person1/100/100" },
]

export default function UsersPage() {
  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">Manage Users</h2>
          <p className="text-muted-foreground">Manage farmers and consumers on your platform.</p>
        </div>
        <Button className="gap-2">
          <UserPlus className="h-4 w-4" /> Add New User
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">User</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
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
                    <Badge variant="outline">{user.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.status === "Active" ? "default" : "secondary"}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
