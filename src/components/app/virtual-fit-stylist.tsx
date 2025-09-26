
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import ArView from "./ar-view";
import ClothingSelector from "./clothing-selector";
import StyleSuggestionsCard from "./style-suggestions-card";
import { PlaceHolderImages as clothingItems, type ImagePlaceholder as ClothingItem } from "@/lib/placeholder-images";
import { getAiStyleSuggestions } from "@/ai/flows/ai-style-suggestions";
import { Camera, Upload, Video, CameraOff, SwitchCamera, Download, FileImage, Loader2 } from "lucide-react";

export default function VirtualFitStylist() {
  const [userImage, setUserImage] = useState<string | null>(null);
  const [selectedClothing, setSelectedClothing] = useState<ClothingItem | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { toast } = useToast();

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraOn(false);
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOn(true);
      }
    } catch (err) {
      console.error("Camera Error:", err);
      setCameraError("Could not access camera. Please check permissions and try again.");
      setIsCameraOn(false);
    }
  }, [facingMode, stopCamera]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const handleTabChange = (value: string) => {
    if (value === "camera") {
      startCamera();
    } else {
      stopCamera();
    }
  };

  const handleSwitchCamera = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  useEffect(() => {
    if (isCameraOn) {
        startCamera();
    }
  }, [facingMode, isCameraOn, startCamera]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        if(facingMode === 'user') {
            context.translate(video.videoWidth, 0);
            context.scale(-1, 1);
        }
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        setUserImage(canvas.toDataURL("image/jpeg"));
      }
      stopCamera();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUserImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetSuggestions = useCallback(async () => {
    if (!userImage || !selectedClothing) {
      toast({
        title: "Missing information",
        description: "Please provide an image and select a clothing item.",
        variant: "destructive",
      });
      return;
    }
    setIsLoadingAi(true);
    setAiSuggestions(null);
    try {
      const result = await getAiStyleSuggestions({
        photoDataUri: userImage,
        clothingDescription: selectedClothing.description,
      });
      setAiSuggestions(result.styleSuggestions);
    } catch (error) {
      console.error("AI Style Suggestion Error:", error);
      toast({
        title: "AI Error",
        description: "Could not generate style suggestions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingAi(false);
    }
  }, [userImage, selectedClothing, toast]);

  const handleScreenshot = () => {
    if (!userImage || !selectedClothing) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const userImg = new Image();
    userImg.crossOrigin = 'anonymous';
    const clothingImg = new Image();
    clothingImg.crossOrigin = 'anonymous';

    const userImgPromise = new Promise(resolve => { userImg.onload = resolve; });
    const clothingImgPromise = new Promise(resolve => { clothingImg.onload = resolve; });
    
    userImg.src = userImage;
    clothingImg.src = selectedClothing.imageUrl;

    Promise.all([userImgPromise, clothingImgPromise]).then(() => {
        const arView = document.getElementById('ar-view');
        if(!arView) return;
        
        const arViewRatio = arView.clientWidth / arView.clientHeight;
        const userImgRatio = userImg.width / userImg.height;

        let drawWidth, drawHeight, dx, dy;

        if (arViewRatio > userImgRatio) {
            drawWidth = arView.clientWidth;
            drawHeight = arView.clientWidth / userImgRatio;
            dx = 0;
            dy = (arView.clientHeight - drawHeight) / 2;
        } else {
            drawHeight = arView.clientHeight;
            drawWidth = arView.clientHeight * userImgRatio;
            dy = 0;
            dx = (arView.clientWidth - drawWidth) / 2;
        }

        canvas.width = arView.clientWidth;
        canvas.height = arView.clientHeight;

        ctx.drawImage(userImg, dx, dy, drawWidth, drawHeight);

        const clothingAspectRatio = clothingImg.width / clothingImg.height;
        const overlayHeight = canvas.height * 0.75;
        const overlayWidth = overlayHeight * clothingAspectRatio;
        
        const overlayX = (canvas.width - overlayWidth) / 2;
        const overlayY = (canvas.height - overlayHeight) / 2;

        ctx.drawImage(clothingImg, overlayX, overlayY, overlayWidth, overlayHeight);

        const link = document.createElement('a');
        link.download = 'virtual-fit.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    }).catch(error => {
        console.error("Error loading images for screenshot", error);
        toast({
            title: "Screenshot Error",
            description: "Could not load images to create screenshot.",
            variant: "destructive",
        });
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="py-6">
        <div className="container mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight font-headline text-primary">
            Virtual Fit Stylist
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
            Your personal AI fashion stylist. Use your camera or upload a photo to try on outfits and get instant style advice.
          </p>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
          
          <div className="lg:col-span-3">
            <Card className="overflow-hidden shadow-lg h-full">
              <CardContent className="p-0">
                <ArView
                  userImage={userImage}
                  videoRef={videoRef}
                  showVideo={isCameraOn}
                  selectedClothing={selectedClothing}
                />
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileImage className="text-primary"/> 1. Your Picture</CardTitle>
                <CardDescription>Use your camera or upload a photo.</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="camera" onValueChange={handleTabChange} className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="camera"><Camera className="mr-2 h-4 w-4" />Live Camera</TabsTrigger>
                    <TabsTrigger value="upload"><Upload className="mr-2 h-4 w-4" />Upload Photo</TabsTrigger>
                  </TabsList>
                  <TabsContent value="camera" className="mt-4">
                    <div className="flex flex-col items-center gap-4">
                      {isCameraOn ? (
                        <div className="flex items-center gap-2">
                           <Button onClick={capturePhoto}><Camera className="mr-2 h-4 w-4" />Capture</Button>
                           <Button variant="outline" onClick={handleSwitchCamera}><SwitchCamera className="mr-2 h-4 w-4" />Switch</Button>
                           <Button variant="ghost" size="icon" onClick={stopCamera}><CameraOff className="h-4 w-4" /></Button>
                        </div>
                      ) : (
                        <Button onClick={startCamera}><Video className="mr-2 h-4 w-4" />Start Camera</Button>
                      )}
                      {cameraError && <p className="text-destructive text-sm">{cameraError}</p>}
                    </div>
                  </TabsContent>
                  <TabsContent value="upload" className="mt-4">
                    <div className="flex justify-center">
                        <Button asChild variant="outline">
                            <label htmlFor="upload-button" className="cursor-pointer">
                                <Upload className="mr-2 h-4 w-4" /> Choose a file
                                <input id="upload-button" type="file" accept="image/*" className="sr-only" onChange={handleImageUpload} />
                            </label>
                        </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-primary"><path d="M20.28 20.28L3.72 3.72"/><path d="M12 12L2 22"/><path d="M22 2L12 12"/><path d="M15 2l-3 3l-3-3l-3 3l-3-3"/><path d="M9 22l3-3l3 3l3-3l3 3"/></svg>
                    2. Select Clothing
                </CardTitle>
                <CardDescription>Pick an item to virtually try on.</CardDescription>
              </CardHeader>
              <CardContent>
                <ClothingSelector
                  items={clothingItems}
                  selectedItem={selectedClothing}
                  onSelect={setSelectedClothing}
                />
              </CardContent>
            </Card>

            <StyleSuggestionsCard
              suggestions={aiSuggestions}
              isLoading={isLoadingAi}
              onGetSuggestions={handleGetSuggestions}
              isActionable={!!userImage && !!selectedClothing}
            />

            <Button onClick={handleScreenshot} disabled={!userImage || !selectedClothing} size="lg">
              <Download className="mr-2 h-4 w-4" />
              Download Your Look
            </Button>

          </div>
        </div>
      </main>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
