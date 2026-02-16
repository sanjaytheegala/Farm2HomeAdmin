"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Plus, Search, Filter, Eye, Pencil } from "lucide-react"
import Image from "next/image"

const initialCrops = [
  { id: 1, name: "Golden Corn", category: "Vegetables", price: "$2.50/kg", stock: "450kg", image: "https://picsum.photos/seed/corn/600/400" },
  { id: 2, name: "Spring Wheat", category: "Grains", price: "$1.80/kg", stock: "1,200kg", image: "https://picsum.photos/seed/wheat/600/400" },
  { id: 3, name: "Red Tomatoes", category: "Vegetables", price: "$3.20/kg", stock: "150kg", image: "https://picsum.photos/seed/tomatoes/600/400" },
  { id: 4, name: "Basmati Rice", category: "Grains", price: "$4.50/kg", stock: "800kg", image: "https://picsum.photos/seed/rice/600/400" },
]

export default function CropsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")

  const filteredCrops = initialCrops.filter(crop => {
    const matchesSearch = crop.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || crop.category.toLowerCase() === categoryFilter.toLowerCase()
    return matchesSearch && matchesCategory
  })

  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">Manage Crops</h2>
          <p className="text-muted-foreground">Monitor inventory and pricing of available produce.</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Add New Crop
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Search crops..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="vegetables">Vegetables</SelectItem>
              <SelectItem value="grains">Grains</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {filteredCrops.map((crop) => (
          <Card key={crop.id} className="overflow-hidden group hover:shadow-md transition-shadow">
            <div className="relative h-48 w-full overflow-hidden">
              <Image 
                src={crop.image} 
                alt={crop.name} 
                fill 
                className="object-cover transition-transform group-hover:scale-105"
                data-ai-hint="crop agriculture"
              />
            </div>
            <CardHeader className="p-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{crop.name}</CardTitle>
                <Badge variant="secondary">{crop.category}</Badge>
              </div>
              <CardDescription>Available in local farms</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground font-medium">Price: {crop.price}</span>
                <span className="text-primary font-bold">Stock: {crop.stock}</span>
              </div>
            </CardContent>
            <CardFooter className="p-4 pt-0 border-t mt-4 flex gap-2">
              <Button variant="outline" size="sm" className="flex-1 gap-2">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Button>
              <Button size="sm" className="flex-1 gap-2">
                <Eye className="h-3.5 w-3.5" /> Details
              </Button>
            </CardFooter>
          </Card>
        ))}
        {filteredCrops.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <p className="text-muted-foreground">No crops found matching your criteria.</p>
          </div>
        )}
      </div>
    </main>
  )
}
