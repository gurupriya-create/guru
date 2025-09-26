"use client";

import React from "react";
import Image from "next/image";
import { type ImagePlaceholder as ClothingItem } from "@/lib/placeholder-images";
import { Card } from "@/components/ui/card";
import { PersonStanding } from "lucide-react";

interface ArViewProps {
  userImage: string | null;
  videoRef: React.RefObject<HTMLVideoElement>;
  showVideo: boolean;
  selectedClothing: ClothingItem | null;
}

const ArView: React.FC<ArViewProps> = ({
  userImage,
  videoRef,
  showVideo,
  selectedClothing,
}) => {
  return (
    <div id="ar-view" className="relative w-full aspect-[3/4] bg-muted/50 rounded-lg overflow-hidden flex items-center justify-center">
      {!userImage && !showVideo && (
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
          <PersonStanding size={64} strokeWidth={1} />
          <p className="text-center">Your image will appear here</p>
        </div>
      )}

      {userImage && !showVideo && (
        <Image
          src={userImage}
          alt="User"
          fill
          className="object-cover"
          priority
        />
      )}

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover transform -scale-x-1 ${showVideo ? "block" : "hidden"}`}
      />

      {selectedClothing && userImage && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative w-3/4 h-3/4">
             <Image
                src={selectedClothing.imageUrl}
                alt={selectedClothing.name}
                fill
                data-ai-hint={selectedClothing.imageHint}
                className="object-contain drop-shadow-2xl transition-all duration-500 ease-in-out transform animate-in fade-in"
             />
          </div>
        </div>
      )}
    </div>
  );
};

export default ArView;
