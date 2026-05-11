import { Asset } from '../types';

export const formatDuration = (seconds: number | null) => {
    if (seconds === null) return "N/A";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
};

export const getVideoThumbnailAlt = (asset: Asset) => {
    const rawName = asset.name || "";
    const withoutExt = rawName.replace(/\.[^/.]+$/, "");
    const pretty = withoutExt.replace(/[-_]+/g, " ").trim();
    const base = pretty || "video asset";
    return `Thumbnail image for video ${base}`;
};
