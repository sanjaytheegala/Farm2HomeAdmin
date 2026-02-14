
"use client"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sprout, Plus } from "lucide-react"
import Image from "next/image"

const crops = [
  { id: 1, name: "Golden Corn", category: "Vegetables", price: "$2.50/kg", stock: "450kg", image: "https://picsum.photos/seed/corn/600/400" },
  { id: 2, name: "Spring Wheat", category: "Grains", price: "$1.80/kg", stock: "1,200kg", image: "https://picsum.photos/seed/wheat/600/400" },
  { id: 3, name: "Red Tomatoes", category: "Vegetables", price: "$3.20/kg", stock: "150kg", image: "https://picsum.photos/seed/tomatoes/600/400" },
  { id: 4, name: "Basmati Rice", category: "Grains", price: "$4.50/kg", stock: "800kg", image: "https://picsum.photos/seed/rice/600/400" },
]

export default function CropsPage() {
  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">Manage Crops</h2>
          <p className="text-muted-foreground">Monitor inventory and pricing of available produce.</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Add New Crop
        </Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {crops.map((crop) => (
          <Card key={crop.id} className="overflow-hidden">
            <div className="relative h-48 w-full">
              <Image 
                src={crop.image} 
                alt={crop.name} 
                fill 
                className="object-cover"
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
              <Button variant="outline" size="sm" className="flex-1">Edit</Button>
              <Button size="sm" className="flex-1">Details</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </main>
  )
}
