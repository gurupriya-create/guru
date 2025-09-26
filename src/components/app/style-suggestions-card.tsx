"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface StyleSuggestionsCardProps {
  suggestions: string | null;
  isLoading: boolean;
  onGetSuggestions: () => void;
  isActionable: boolean;
}

const StyleSuggestionsCard: React.FC<StyleSuggestionsCardProps> = ({
  suggestions,
  isLoading,
  onGetSuggestions,
  isActionable,
}) => {
  return (
    <Card className="shadow-lg bg-card/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Sparkles className="text-accent" /> 3. Get AI Advice</CardTitle>
        <CardDescription>Let our AI stylist give you feedback.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!suggestions && !isLoading && (
          <Button onClick={onGetSuggestions} disabled={!isActionable || isLoading} className="bg-accent text-accent-foreground hover:bg-accent/90 w-full">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Analyze My Style
          </Button>
        )}

        {isLoading && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}

        {suggestions && (
          <div className="text-sm prose prose-sm dark:prose-invert max-w-none prose-p:my-2">
            <p>{suggestions}</p>
          </div>
        )}

         {suggestions && (
             <Button onClick={onGetSuggestions} disabled={isLoading} variant="secondary" className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Regenerate
             </Button>
         )}
      </CardContent>
    </Card>
  );
};

export default StyleSuggestionsCard;
