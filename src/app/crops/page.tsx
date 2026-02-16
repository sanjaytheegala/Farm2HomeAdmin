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
import { Plus, Search, Filter, Eye, Pencil, Sprout } from "lucide-react"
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
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between animate-in fade-in slide-in-from-top-4 duration-500">
        <div>
          <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">Manage Crops</h2>
          <p className="text-muted-foreground">Monitor inventory and pricing of available produce.</p>
        </div>
        <Button className="gap-2 shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-6">
          <Plus className="h-4 w-4" /> Add New Crop
        </Button>
      </div>

      <Card className="p-4 shadow-md border-white/50 glass-effect animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search crops..." 
              className="pl-9 bg-muted/30 border-none rounded-full focus-visible:ring-primary/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px] bg-muted/30 border-none rounded-full focus:ring-primary/50">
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
      </Card>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {filteredCrops.map((crop, idx) => (
          <Card 
            key={crop.id} 
            className="overflow-hidden group hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 border-white/50 bg-card animate-in fade-in slide-in-from-bottom-4 ease-out fill-mode-backwards"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <div className="relative h-48 w-full overflow-hidden">
              <Image 
                src={crop.image} 
                alt={crop.name} 
                fill 
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                data-ai-hint="crop agriculture"
              />
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Badge className="bg-white/90 text-primary hover:bg-white shadow-lg">Featured</Badge>
              </div>
            </div>
            <CardHeader className="p-4">
              <div className="flex items-center justify-between mb-1">
                <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors">{crop.name}</CardTitle>
                <Badge variant="secondary" className="bg-secondary/10 text-secondary-foreground">{crop.category}</Badge>
              </div>
              <CardDescription className="flex items-center gap-1">
                <Sprout className="h-3 w-3 text-primary" /> Organic locally grown
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground font-medium">Price: <span className="text-foreground">{crop.price}</span></span>
                <span className="text-primary font-bold bg-primary/5 px-2 py-0.5 rounded-full">Stock: {crop.stock}</span>
              </div>
            </CardContent>
            <CardFooter className="p-4 pt-0 border-t mt-4 flex gap-2">
              <Button variant="outline" size="sm" className="flex-1 gap-2 rounded-full hover:bg-primary/5 hover:text-primary transition-all">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Button>
              <Button size="sm" className="flex-1 gap-2 rounded-full shadow-md hover:shadow-lg transition-all">
                <Eye className="h-3.5 w-3.5" /> Details
              </Button>
            </CardFooter>
          </Card>
        ))}
        {filteredCrops.length === 0 && (
          <div className="col-span-full py-32 text-center animate-in fade-in zoom-in-95 duration-500">
            <Search className="h-12 w-12 text-muted/30 mx-auto mb-4" />
            <h3 className="text-xl font-semibold">No crops found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or search terms.</p>
          </div>
        )}
      </div>
    </main>
  )
}