import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { X, Play, Pause, Volume2, VolumeX, Maximize, Subtitles } from "lucide-react";

export default function Player({ stream, title, onClose, onProgress, initialTime = 0 }) {
  const videoRef = useRef(null); const hlsRef = useRef(null); const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false); const [progress, setProgress] = useState(0); const [duration, setDuration] = useState(0);
  const [subtitleUrl, setSubtitleUrl] = useState("");
  useEffect(() => {
    const video = videoRef.current; if (!video || !stream?.url) return;
    const isHls = stream.type === "hls" || stream.url.includes(".m3u8");
    if (isHls && Hls.isSupported()) { const hls = new Hls(); hls.loadSource(stream.url); hls.attachMedia(video); hlsRef.current = hls; }
    else { video.src = stream.url; }
    const onTime = () => { setProgress(video.currentTime || 0); setDuration(video.duration || 0); onProgress?.(video.currentTime || 0); };
    const onMetadata = () => { if (initialTime > 0 && Number.isFinite(video.duration)) video.currentTime = Math.min(initialTime, Math.max(0, video.duration - 1)); onTime(); };
    video.addEventListener("timeupdate", onTime); video.addEventListener("loadedmetadata", onMetadata);
    video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    return () => { video.removeEventListener("timeupdate", onTime); video.removeEventListener("loadedmetadata", onMetadata); hlsRef.current?.destroy(); hlsRef.current = null; };
  }, [stream?.url, initialTime]);
  function togglePlay() { const v = videoRef.current; if (!v) return; if (v.paused) v.play().then(() => setPlaying(true)); else { v.pause(); setPlaying(false); } }
  function seek(e) { const v = videoRef.current; if (v && duration) v.currentTime = Number(e.target.value); }
  function fullscreen() { videoRef.current?.requestFullscreen?.(); }
  async function addSubtitle(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      let content = await file.text();
      if (file.name.toLowerCase().endsWith(".srt")) {
        content = "WEBVTT\n\n" + content.replace(/^\uFEFF/, "")
          .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
      } else if (!content.trimStart().startsWith("WEBVTT")) {
        throw new Error("O arquivo não parece ser uma legenda WebVTT ou SRT válida.");
      }
      const blob = new Blob([content], { type: "text/vtt" });
      const nextUrl = URL.createObjectURL(blob);
      setSubtitleUrl(current => {
        if (current) URL.revokeObjectURL(current);
        return nextUrl;
      });
    } catch (error) {
      console.error("Falha ao carregar legenda:", error);
      alert(error.message || "Não foi possível carregar essa legenda.");
    }
    e.target.value = "";
  }
  useEffect(() => () => { if (subtitleUrl) URL.revokeObjectURL(subtitleUrl); }, [subtitleUrl]);
  const time = n => `${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,"0")}`;
  return <div className="fixed inset-0 z-[80] flex flex-col bg-black"><header className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent p-5"><div><div className="font-semibold">{title}</div><div className="text-xs text-white/50">{stream?.name}</div></div><button onClick={onClose} className="rounded-full bg-white/10 p-2 hover:bg-white/20"><X/></button></header>
    <div className="grid min-h-0 flex-1 place-items-center"><video ref={videoRef} className="max-h-full w-full" playsInline crossOrigin="anonymous"><track kind="subtitles" src={subtitleUrl} srcLang="pt" label="Legenda carregada" default={!!subtitleUrl}/></video></div>
    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 to-transparent px-5 pb-6 pt-12"><input aria-label="Progresso" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(progress,duration || 0)} onChange={seek} className="mb-3 h-1 w-full cursor-pointer accent-violet-500"/><div className="flex items-center gap-4"><button onClick={togglePlay}>{playing ? <Pause/> : <Play/>}</button><span className="text-xs tabular-nums text-white/60">{time(progress)} / {time(duration)}</span><div className="ml-auto flex items-center gap-4"><button onClick={() => { const v=videoRef.current; if(v){v.muted=!v.muted;setMuted(v.muted);} }}>{muted ? <VolumeX/> : <Volume2/>}</button><label className="flex cursor-pointer items-center gap-2 text-xs text-white/70"><Subtitles size={18}/> Legendas<input type="file" accept=".vtt,.srt,text/vtt,application/x-subrip" onChange={addSubtitle} className="hidden"/></label><button onClick={fullscreen}><Maximize/></button></div></div></div>
  </div>;
}