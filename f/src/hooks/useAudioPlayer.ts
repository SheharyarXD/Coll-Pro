import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/use-toast.ts";

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentUrlRef = useRef<string | null>(null);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [playState, setPlayState] = useState<"stop" | "play" | "resume" | "pause">("stop");

  const viciDialerUrl = import.meta.env.VITE_VICIDIALER_URL;

  const cleanupAudio = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.src = "";
      audio.load();
    }
    audioRef.current = null;

    if (currentUrlRef.current) {
      URL.revokeObjectURL(currentUrlRef.current);
      currentUrlRef.current = null;
    }

    setAudioUrl(null);
  };

  // cleanup on unmount
  useEffect(() => {
    return () => cleanupAudio();
  }, []);

  const getAudioFile = async (call: { campaignId: string; phoneNumber: string }): Promise<Blob | null> => {
    try {
      if (!call.campaignId) {
        toast({ title: "Error", description: "Campaign Id not found", variant: "destructive" });
        return null;
      }

      const response = await fetch(
          `${viciDialerUrl}/api/recordings/download?campaign_id=${call.campaignId}&list_id=${call.campaignId}&phone_number=${call.phoneNumber}`,
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch audio: ${response.status}`);
      }

      return await response.blob();
    } catch (error) {
      toast({ title: "Error", description: "Failed to fetch audio file.", variant: "destructive" });
      console.error("Failed to fetch audio file:", error);
      return null;
    }
  };

  const playAudioFile = async (call: { id: string; campaignId: string; phoneNumber: string }) => {
    const id = call.id;
    setPlayingId(id);

    cleanupAudio();
    setPlayState("stop");

    const blob = await getAudioFile(call);
    if (!blob) {
      setPlayingId(null);
      setPlayState("stop");
      return;
    }

    const url = URL.createObjectURL(blob);
    currentUrlRef.current = url;
    setAudioUrl(url);

    const audio = new Audio(url);
    audioRef.current = audio;

    const onPlay = () => setPlayState("play");
    const onPause = () => {
      // if paused because ended, ended handler will set stop
      if (!audio.ended) setPlayState("pause");
    };
    const onEnded = () => {
      setPlayState("stop");
      setPlayingId(null);
      cleanupAudio();
    };
    const onError = () => {
      setPlayState("stop");
      setPlayingId(null);
      cleanupAudio();
      // toast({ title: "Error", description: "Audio failed to play.", variant: "destructive" });
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    try {
      await audio.play(); // important: await so errors are catchable
      // play event will set playState
    } catch (e) {
      onError();
    }
  };

  const pauseAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause(); // pause event updates state
  };

  const resumeAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      await audio.play();
      setPlayState("resume"); // optional, but play event will set "play"
    } catch (e) {
      toast({ title: "Error", description: "Browser blocked playback.", variant: "destructive" });
    }
  };

  const stopAudio = () => {
    setPlayState("stop");
    setPlayingId(null);
    cleanupAudio();
  };

  const downloadFile = async (call: { campaignId: string; phoneNumber: string }) => {
    const blob = await getAudioFile(call);
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${call.phoneNumber || "recording"}.mp3`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return {
    playState,
    playingId,
    audioUrl,
    playAudioFile,
    pauseAudio,
    resumeAudio,
    stopAudio,
    downloadFile,
  };
}
