import { getAuthTokenCookie } from "@/lib/auth";
import { Play, Pause, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { LibraryAudioPlayer } from "@/features/file-library/components/LibraryAudioPlayer";

export default function AuthAudio({
  src,
  onSizeLoaded,
  onDurationLoaded,
  className,
  variant = "compact",
}: {
  src: string;
  onSizeLoaded?: (size: number) => void;
  onDurationLoaded?: (duration: string) => void;
  className?: string;
  variant?: "compact" | "full";
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!src) return;
    let revoked = false;
    setIsLoading(true);
    const token = getAuthTokenCookie();
    fetch(src, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (blob && !revoked) {
          const url = URL.createObjectURL(blob);
          setBlobUrl(url);
          onSizeLoaded?.(blob.size);

          // Get duration
          const tempAudio = new Audio(url);
          tempAudio.onloadedmetadata = () => {
            const minutes = Math.floor(tempAudio.duration / 60);
            const seconds = Math.floor(tempAudio.duration % 60);
            onDurationLoaded?.(`${minutes}:${seconds.toString().padStart(2, "0")}`);
            setIsLoading(false);
          };
          
          // Fallback if metadata takes too long or fails but blob is there
          tempAudio.onerror = () => setIsLoading(false);
        } else {
          setIsLoading(false);
        }
      })
      .catch(() => {
        setIsLoading(false);
      });
    return () => {
      revoked = true;
      setBlobUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center p-2 ${className ?? ""}`}>
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!blobUrl) {
    return <div className={`h-8 w-8 rounded-full bg-muted animate-pulse ${className ?? ""}`} />;
  }

  if (variant === "full") {
    return (
      <div className={className}>
        <LibraryAudioPlayer 
          url={blobUrl} 
          name={src.split("/").pop() || "Audio"} 
          className="bg-transparent p-0"
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-full"
        onClick={togglePlay}
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </Button>
      <audio
        ref={audioRef}
        onEnded={() => setIsPlaying(false)}
        className="hidden"
      >
        <source src={blobUrl} />
      </audio>
    </div>
  );
}
