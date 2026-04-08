"use client";

import React, { useState } from "react";
import { collection, deleteDoc, doc } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index";
import { 
  Star, 
  Trash2, 
  ShieldAlert, 
  MessageCircle, 
  User, 
  Search,
  CheckCircle2,
  Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function ReviewsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");

  const reviewsQuery = useMemoFirebase(() => collection(firestore, "reviews"), [firestore]);
  const { data: reviews, loading, error } = useCollection(reviewsQuery);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this review? This action cannot be undone.")) return;

    try {
      await deleteDoc(doc(firestore, "reviews", id));
      toast.success("Review deleted successfully");
    } catch (err) {
      console.error("Error deleting review:", err);
      toast.error("Failed to delete review");
    }
  };

  const filteredReviews = (reviews || []).filter(review => 
    review.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    review.consumerName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderStars = (rating) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star 
            key={s} 
            size={14} 
            className={s <= rating ? "fill-yellow-400 text-yellow-400" : "text-slate-300 dark:text-slate-600"} 
          />
        ))}
      </div>
    );
  };

  if (error) {
    return (
      <div className="p-10 text-center space-y-4">
        <div className="h-20 w-20 bg-red-50 dark:bg-red-900/10 rounded-full flex items-center justify-center mx-auto text-red-500">
          <ShieldAlert size={40} />
        </div>
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p className="text-slate-500">You don't have permission to view reviews or a database error occurred.</p>
      </div>
    );
  }

  return (
    <main className="p-6 lg:p-10 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-foreground">Review Moderation</h1>
          <p className="text-slate-500 dark:text-muted-foreground text-sm font-medium italic">Oversee and manage platform feedback integrity.</p>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search reviews or users..." 
            className="pl-9 h-11 bg-white dark:bg-[#1a1f2e] border-slate-200 dark:border-border/50 rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-slate-100 dark:bg-slate-800/50 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="py-20 text-center bg-slate-50 dark:bg-[#111622] rounded-[40px] border-2 border-dashed border-slate-200 dark:border-border/50">
          <MessageCircle className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-bold">No reviews found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredReviews.map((review) => (
            <Card key={review.id} className="border-none shadow-sm bg-white dark:bg-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-[32px] overflow-hidden group">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="bg-slate-50 dark:bg-slate-800/50 border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    ID: #{review.id.slice(0, 6).toUpperCase()}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleDelete(review.id)}
                    className="h-8 w-8 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  {renderStars(review.rating || 0)}
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed italic">
                    "{review.comment}"
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-50 dark:border-border/50 flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <User size={12} className="text-primary" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                      {review.consumerName || "Anonymous User"}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                      <Clock size={12} />
                      {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Active'}
                    </div>
                    <Badge className="bg-green-500/10 text-green-500 text-[10px] px-2 py-0 border-none font-bold">
                      Verified
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
