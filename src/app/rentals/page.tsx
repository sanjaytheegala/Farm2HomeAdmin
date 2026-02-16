"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Truck, Calendar, ArrowRight, Clock } from "lucide-react"
import Image from "next/image"

const equipment = [
  { 
    id: 1, 
    name: "Heavy Duty Tractor", 
    type: "Tractor", 
    status: "Available", 
    rate: "$150/day", 
    image: "https://picsum.photos/seed/tractor/600/400",
    availableFrom: null
  },
  { 
    id: 2, 
    name: "Seed Drill", 
    type: "Seeder", 
    status: "Rented", 
    rate: "$80/day", 
    image: "https://picsum.photos/seed/tools/600/400",
    availableFrom: "Nov 15, 2023"
  },
  { 
    id: 3, 
    name: "Harvester 3000", 
    type: "Harvester", 
    status: "Available", 
    rate: "$300/day", 
    image: "https://picsum.photos/seed/harvester/600/400",
    availableFrom: null
  },
]

export default function RentalsPage() {
  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">Equipment Rentals</h2>
        <p className="text-muted-foreground">Manage and track agricultural equipment shared across farms.</p>
      </div>

      <div className="grid gap-6">
        {equipment.map((item) => (
          <Card key={item.id} className="flex flex-col overflow-hidden md:flex-row hover:shadow-md transition-shadow">
            <div className="relative h-48 w-full md:h-auto md:w-64">
              <Image 
                src={item.image} 
                alt={item.name} 
                fill 
                className="object-cover"
                data-ai-hint="tractor farming"
              />
            </div>
            <div className="flex flex-1 flex-col">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Truck className="h-5 w-5 text-primary" />
                    <CardTitle>{item.name}</CardTitle>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant={item.status === "Available" ? "default" : "secondary"}>
                      {item.status}
                    </Badge>
                    {item.status === "Rented" && item.availableFrom && (
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                        <Clock className="h-3 w-3" />
                        Available from: {item.availableFrom}
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  High-performance {item.type.toLowerCase()} suitable for large scale farming operations. Built for durability and efficiency.
                </p>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>Rental Rate: <strong className="text-primary">{item.rate}</strong></span>
                  </div>
                </div>
              </CardContent>
              <div className="mt-auto flex justify-end p-6 pt-0">
                <Button variant="outline" className="gap-2 border-primary text-primary hover:bg-primary/5">
                  View Schedule <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </main>
  )
}
