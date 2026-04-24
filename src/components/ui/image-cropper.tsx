"use client";

import React, { useState, useRef, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

interface ImageCropperProps {
    imageFile: File | null;
    isOpen: boolean;
    onClose: () => void;
    onCropComplete: (croppedBlob: Blob) => void;
}

export function ImageCropper({
    imageFile,
    isOpen,
    onClose,
    onCropComplete,
}: ImageCropperProps) {
    const [src, setSrc] = useState<string | null>(null);
    const [zoom, setZoom] = useState(1);
    const [isProcessing, setIsProcessing] = useState(false);

    // Dimensions
    const MIN_DIMENSION = 300;
    const CROP_SIZE = 300; // The size of the circular crop area in pixels

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    // Create object URL when file changes
    useEffect(() => {
        if (imageFile) {
            const url = URL.createObjectURL(imageFile);
            setSrc(url);
            setZoom(1);
            return () => URL.revokeObjectURL(url);
        } else {
            setSrc(null);
        }
    }, [imageFile]);

    // Initial draw and redraw on zoom
    useEffect(() => {
        draw();
    }, [src, zoom]);

    const draw = () => {
        if (!canvasRef.current || !imageRef.current || !src) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const img = imageRef.current;

        // Calculate visualization dimensions
        // We want the image to be centered and scaled by zoom
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        // Check if loaded
        if (img.width === 0) return;

        // We'll scale the image such that the smaller dimension fits the crop area at zoom=1
        // or we can fit the whole image in the canvas? 
        // Usually for avatars, we want to zoom IN.

        // Let's base scale on forcing the image to cover the crop area at zoom 1
        // The "viewport" is CROP_SIZE.
        const scaleToFit = Math.max(CROP_SIZE / img.width, CROP_SIZE / img.height);
        const scale = scaleToFit * zoom;

        const drawWidth = img.width * scale;
        const drawHeight = img.height * scale;

        const drawX = centerX - drawWidth / 2;
        const drawY = centerY - drawHeight / 2;

        // Draw image
        ctx.save();
        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

        // Draw Overlay (darken outside circle)
        ctx.globalCompositeOperation = 'destination-in';

        // This part is tricky if we want a visual overlay vs actually cropping the Canvas context.
        // For the UI, we usually draw the full image, then draw a "mask" on top to darken outside.
        // But here we're doing simple canvas manipulations.
        // Let's just draw a semi-transparent black overlay then clear a circle in the middle? 
        // Or just putting a div overlay on top of canvas is easier for React.

        // Actually, for "preview" purposes, keeping the canvas purely for the image and using CSS for overlay is smoother.
        // But since I need to CROP it later, I need the math anyway.

        ctx.restore();
    };

    const handleSave = async () => {
        if (!imageRef.current || !canvasRef.current) return;

        setIsProcessing(true);

        try {
            const img = imageRef.current;
            const canvas = document.createElement('canvas');
            canvas.width = CROP_SIZE;
            canvas.height = CROP_SIZE;
            const ctx = canvas.getContext('2d');

            if (!ctx) throw new Error("Could not get canvas context");

            // Circular clipping path
            ctx.beginPath();
            ctx.arc(CROP_SIZE / 2, CROP_SIZE / 2, CROP_SIZE / 2, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();

            // Draw the portion of the image that was visible in the center of our view
            // Replicating the logic from 'draw':
            // The view canvas was likely larger (e.g. 400x400) to show context.
            // Let's assume view canvas was `CROP_SIZE` for simplicity or we map coordinates.

            // Actually simplest is: 
            // We know we centered the image.
            // zoom=1 means the image covers the CROP_SIZE exactly on its smallest dimension.

            const scaleToFit = Math.max(CROP_SIZE / img.width, CROP_SIZE / img.height);
            const scale = scaleToFit * zoom;

            const drawWidth = img.width * scale;
            const drawHeight = img.height * scale;

            // Center in the new canvas
            const drawX = (CROP_SIZE - drawWidth) / 2;
            const drawY = (CROP_SIZE - drawHeight) / 2;

            ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

            canvas.toBlob((blob) => {
                if (blob) {
                    onCropComplete(blob);
                    onClose();
                }
                setIsProcessing(false);
            }, 'image/jpeg', 0.9);

        } catch (e) {
            console.error(e);
            setIsProcessing(false);
        }
    };

    if (!src) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Crop Profile Picture</DialogTitle>
                    <DialogDescription className="sr-only">
                        Adjust and crop your uploaded image to fit the profile picture requirements.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col items-center gap-4 py-4">
                    <div className="relative w-[300px] h-[300px] overflow-hidden rounded-full border-2 border-primary bg-muted">
                        {/* This hidden image is used as source for canvas operations */}
                        <img
                            ref={imageRef}
                            src={src}
                            alt="Source"
                            className="absolute opacity-0 pointer-events-none"
                            onLoad={() => draw()}
                        />

                        {/* Visual Canvas */}
                        <canvas
                            ref={canvasRef}
                            width={CROP_SIZE}
                            height={CROP_SIZE}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="w-full max-w-xs space-y-2">
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                            <Label>Zoom</Label>
                            <span>{Math.round(zoom * 100)}%</span>
                        </div>
                        <Slider
                            value={[zoom]}
                            min={1}
                            max={3}
                            step={0.1}
                            onValueChange={(vals) => setZoom(vals[0])}
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isProcessing}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isProcessing}>
                        {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Information
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
