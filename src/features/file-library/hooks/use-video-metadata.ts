import { useState, useEffect } from 'react';
import { Asset } from '../types';

export function useVideoMetadata(assets: Asset[]) {
    const [durationById, setDurationById] = useState<Record<string, number>>({});
    const [thumbnailById, setThumbnailById] = useState<Record<string, string>>({});

    useEffect(() => {
        const disposers: Array<() => void> = [];
        assets.forEach((a) => {
            // Compute missing durations
            if ((a.duration == null || a.duration === 0) && !durationById[a.id] && a.url) {
                const video = document.createElement("video");
                video.preload = "metadata";
                video.src = a.url;
                const onLoaded = () => {
                    setDurationById((prev) => ({
                        ...prev,
                        [a.id]: Math.floor(video.duration || 0),
                    }));
                };
                const onError = () => {
                    setDurationById((prev) => ({ ...prev, [a.id]: 0 }));
                };
                video.addEventListener("loadedmetadata", onLoaded);
                video.addEventListener("error", onError);
                try {
                    video.load();
                } catch { }
                disposers.push(() => {
                    video.removeEventListener("loadedmetadata", onLoaded);
                    video.removeEventListener("error", onError);
                });
            }

            // Generate a thumbnail
            if (!thumbnailById[a.id] && a.url) {
                const video = document.createElement("video");
                video.preload = "auto";
                video.muted = true;
                video.crossOrigin = "anonymous";
                video.src = a.url;
                const capture = () => {
                    try {
                        const canvas = document.createElement("canvas");
                        const targetW = 160;
                        const ratio = video.videoWidth && video.videoHeight ? video.videoHeight / video.videoWidth : 9 / 16;
                        canvas.width = targetW;
                        canvas.height = Math.round(targetW * ratio);
                        const ctx = canvas.getContext("2d");
                        if (ctx) {
                            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                            const dataUrl = canvas.toDataURL("image/jpeg");
                            setThumbnailById((prev) => ({ ...prev, [a.id]: dataUrl }));
                        }
                    } catch { }
                };
                const onLoaded = () => {
                    try {
                        video.currentTime = Math.min(0.1, (video.duration || 1) - 0.1);
                    } catch { }
                };
                const onSeeked = () => {
                    capture();
                    cleanup();
                };
                const onError = () => {
                    cleanup();
                };
                const cleanup = () => {
                    video.removeEventListener("loadedmetadata", onLoaded);
                    video.removeEventListener("seeked", onSeeked);
                    video.removeEventListener("error", onError);
                };
                video.addEventListener("loadedmetadata", onLoaded);
                video.addEventListener("seeked", onSeeked);
                video.addEventListener("error", onError);
                try {
                    video.load();
                } catch { }
                disposers.push(cleanup);
            }
        });
        return () => {
            disposers.forEach((d) => d());
        };
    }, [assets, durationById, thumbnailById]);

    return { durationById, thumbnailById };
}
