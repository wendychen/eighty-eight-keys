import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export const StarRating = ({ stars, className }: { stars: number; className?: string }) => (
  <span className={cn("inline-flex gap-0.5", className)} aria-label={`${stars} of 3 stars`}>
    {[1, 2, 3].map((i) => (
      <Star
        key={i}
        className={cn("h-4 w-4", i <= stars ? "fill-primary text-primary" : "text-muted-foreground/40")}
      />
    ))}
  </span>
);
