
"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Truck, Calendar, ArrowRight, Clock, MapPin } from "lucide-react"
import Image from "next/image"

const equipment = [
  { 
    id: 1, 
    name: "Heavy Duty Tractor", 
    type: "Tractor", 
    status: "Available", 
    rate: "₹15000/day", 
    image: "https://picsum.photos/seed/tractor/600/400",
    availableFrom: null,
    location: "North Valley Hub"
  },
  { 
    id: 2, 
    name: "Seed Drill", 
    type: "Seeder", 
    status: "Rented", 
    rate: "₹8000/day", 
    image: "https://picsum.photos/seed/tools/600/400",
    availableFrom: "Nov 15, 2023",
    location: "South Springs Hub"
  },
  { 
    id: 3, 
    name: "Harvester 3000", 
    type: "Harvester", 
    status: "Available", 
    rate: "₹30000/day", 
    image: "https://picsum.photos/seed/harvester/600/400",
    availableFrom: null,
    location: "Central Storage"
  },
]

export default function RentalsPage() {
  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-4 duration-500">
        <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">Equipment Rentals</h2>
        <p className="text-muted-foreground">Manage and track agricultural equipment shared across farms.</p>
      </div>

      <div className="grid gap-6">
        {equipment.map((item, idx) => (
          <Card 
            key={item.id} 
            className="group flex flex-col overflow-hidden md:flex-row hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 border-white/50 glass-effect animate-in fade-in slide-in-from-bottom-6 ease-out fill-mode-backwards"
            style={{ animationDelay: `${idx * 150}ms` }}
          >
            <div className="relative h-48 w-full md:h-auto md:w-80 overflow-hidden">
              <Image 
                src={item.image} 
                alt={item.name} 
                fill 
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                data-ai-hint="tractor farming"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent md:hidden" />
              <div className="absolute bottom-4 left-4 text-white md:hidden">
                <Badge className="bg-primary hover:bg-primary/80 border-none">{item.type}</Badge>
              </div>
            </div>
            <div className="flex flex-1 flex-col">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-primary/10 group-hover:scale-110 transition-transform duration-300">
                      <Truck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <Badge variant="outline" className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground md:inline-flex hidden">{item.type}</Badge>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">{item.name}</CardTitle>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge 
                      variant={item.status === "Available" ? "default" : "secondary"}
                      className={`px-3 py-1 rounded-full ${item.status === "Available" ? "bg-primary shadow-lg shadow-primary/20" : "bg-muted/50"}`}
                    >
                      {item.status}
                    </Badge>
                    {item.status === "Rented" && item.availableFrom && (
                      <div className="flex items-center gap-1.5 text-[10px] text-orange-600 font-bold uppercase tracking-widest bg-orange-100 px-2 py-1 rounded-full animate-pulse">
                        <Clock className="h-3 w-3" />
                        Available from: {item.availableFrom}
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground mb-6 line-clamp-2 md:line-clamp-none">
                  High-performance {item.type.toLowerCase()} suitable for large scale farming operations. Features the latest precision farming technology for maximum efficiency and durability.
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30">
                    <Calendar className="h-4 w-4 text-primary" />
                    <div className="flex flex-col">
                      <span className="text-[10px] text-muted-foreground font-semibold">RATE</span>
                      <strong className="text-primary">{item.rate}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30">
                    <MapPin className="h-4 w-4 text-primary" />
                    <div className="flex flex-col">
                      <span className="text-[10px] text-muted-foreground font-semibold">LOCATION</span>
                      <strong className="text-foreground">{item.location}</strong>
                    </div>
                  </div>
                </div>
              </CardContent>
              <div className="mt-auto flex justify-end p-6 pt-0">
                <Button variant="outline" className="gap-2 border-primary text-primary hover:bg-primary hover:text-white rounded-full px-6 transition-all duration-300">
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
