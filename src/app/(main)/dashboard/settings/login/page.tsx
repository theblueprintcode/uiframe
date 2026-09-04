"use client";

import { useState } from "react";
import { useSettingsStore, LoginImageMode } from "@/stores/settings-store";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SettingsLoginPage() {
  const store = useSettingsStore();

  const [mode, setMode] = useState<LoginImageMode>(store.loginImageMode);
  
  // Brand
  const [glitchSpeed, setGlitchSpeed] = useState(store.glitchSpeed.toString());
  const [loopPauseDuration, setLoopPauseDuration] = useState(store.loopPauseDuration.toString());
  
  // Unsplash
  const [unsplashQuery, setUnsplashQuery] = useState(store.unsplashQuery);
  const [carouselInterval, setCarouselInterval] = useState(store.carouselInterval.toString());

  // Custom Images
  const [customImages, setCustomImages] = useState<string[]>(store.customImages);

  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    store.setLoginImageMode(mode);
    store.setGlitchSpeed(parseInt(glitchSpeed) || 70);
    store.setLoopPauseDuration(parseInt(loopPauseDuration) || 5000);
    store.setUnsplashQuery(unsplashQuery);
    store.setCarouselInterval(parseInt(carouselInterval) || 10000);
    store.setCustomImages(customImages);
    
    setIsCustomSaved(true);
    setTimeout(() => setIsCustomSaved(false), 2000);
  };

  const [isCustomSaved, setIsCustomSaved] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeCustomImage = (index: number) => {
    setCustomImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Login Screen</h3>
        <p className="text-sm text-muted-foreground">
          Configure the background experience for the login and registration pages.
        </p>
      </div>
      <Separator />

      <div className="space-y-8">
        <div className="space-y-2">
          <Label>Background Mode</Label>
          <Select value={mode} onValueChange={(val) => setMode(val as LoginImageMode)}>
            <SelectTrigger className="w-[300px]">
              <SelectValue placeholder="Select a mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Default (Binary Glitch Grid)</SelectItem>
              <SelectItem value="unsplash">Unsplash (Dynamic API Images)</SelectItem>
              <SelectItem value="custom">Custom (Upload your own)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {mode === "default" && (
          <div className="space-y-4 border p-4 rounded-md bg-muted/20">
            <h4 className="font-medium">Default Grid Settings</h4>
            
            <div className="space-y-2">
              <Label>Glitch Animation Speed (ms)</Label>
              <Input 
                type="number" 
                value={glitchSpeed} 
                onChange={(e) => setGlitchSpeed(e.target.value)} 
                className="max-w-[200px]"
              />
              <p className="text-xs text-muted-foreground">Lower is faster. Default: 70</p>
            </div>

            <div className="space-y-2">
              <Label>Loop Pause Duration (ms)</Label>
              <Input 
                type="number" 
                value={loopPauseDuration} 
                onChange={(e) => setLoopPauseDuration(e.target.value)} 
                className="max-w-[200px]"
              />
              <p className="text-xs text-muted-foreground">How long the final logo stays visible before restarting. Default: 5000</p>
            </div>
          </div>
        )}

        {mode === "unsplash" && (
          <div className="space-y-4 border p-4 rounded-md bg-muted/20">
            <h4 className="font-medium">Unsplash Settings</h4>
            
            <div className="space-y-2">
              <Label>Search Query</Label>
              <Input 
                type="text" 
                value={unsplashQuery} 
                onChange={(e) => setUnsplashQuery(e.target.value)} 
                className="max-w-[400px]"
                placeholder="e.g., technology,abstract,dark"
              />
              <p className="text-xs text-muted-foreground">Keywords separated by commas to fetch images.</p>
            </div>

            <div className="space-y-2">
              <Label>Carousel Image Switch Interval (ms)</Label>
              <Input 
                type="number" 
                value={carouselInterval} 
                onChange={(e) => setCarouselInterval(e.target.value)} 
                className="max-w-[200px]"
              />
              <p className="text-xs text-muted-foreground">Time before showing the next image. Default: 10000</p>
            </div>
          </div>
        )}

        {mode === "custom" && (
          <div className="space-y-4 border p-4 rounded-md bg-muted/20">
            <h4 className="font-medium">Custom Images Settings</h4>
            
            <div className="space-y-2">
              <Label>Upload Images</Label>
              <Input 
                type="file" 
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="max-w-[300px]"
              />
              <p className="text-xs text-muted-foreground">Upload images for the background carousel.</p>
            </div>

            <div className="flex flex-wrap gap-4 mt-4">
              {customImages.map((img, i) => (
                <div key={i} className="relative w-32 h-32 rounded-md overflow-hidden border">
                  <img src={img} alt={`Custom ${i}`} className="w-full h-full object-cover" />
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="absolute top-1 right-1 h-6 px-2 text-[10px]"
                    onClick={() => removeCustomImage(i)}
                  >
                    X
                  </Button>
                </div>
              ))}
              {customImages.length === 0 && (
                <p className="text-sm text-muted-foreground italic">No custom images uploaded yet.</p>
              )}
            </div>

            <div className="space-y-2 pt-4">
              <Label>Carousel Image Switch Interval (ms)</Label>
              <Input 
                type="number" 
                value={carouselInterval} 
                onChange={(e) => setCarouselInterval(e.target.value)} 
                className="max-w-[200px]"
              />
            </div>
          </div>
        )}

        <div className="pt-6">
          <Button onClick={handleSave}>
            {isCustomSaved ? "Saved!" : "Save Changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
