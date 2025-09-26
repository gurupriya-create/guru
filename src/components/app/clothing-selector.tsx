"use client";

import React from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { type ImagePlaceholder as ClothingItem } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

interface ClothingSelectorProps {
  items: ClothingItem[];
  selectedItem: ClothingItem | null;
  onSelect: (item: ClothingItem) => void;
}

const ClothingSelector: React.FC<ClothingSelectorProps> = ({ items, selectedItem, onSelect }) => {
  return (
    <Carousel
      opts={{
        align: "start",
        loop: true,
      }}
      className="w-full"
    >
      <CarouselContent>
        {items.map((item) => (
          <CarouselItem key={item.id} className="basis-1/2 md:basis-1/3">
            <div className="p-1">
              <Card
                className={cn(
                  "overflow-hidden cursor-pointer transition-all hover:shadow-md hover:scale-105",
                  selectedItem?.id === item.id && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                )}
                onClick={() => onSelect(item)}
              >
                <CardContent className="p-0 flex flex-col items-stretch">
                  <div className="relative aspect-[3/4] w-full bg-muted/30">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      data-ai-hint={item.imageHint}
                      className="object-cover"
                    />
                  </div>
                  <div className="p-3 text-center">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="hidden sm:flex" />
      <CarouselNext className="hidden sm:flex" />
    </Carousel>
  );
};

export default ClothingSelector;
