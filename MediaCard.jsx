import { Play, Plus, Check } from "lucide-react";
export default function MediaCard({ item, onOpen, saved, onToggleSave }) {
  return <article className="group w-[142px] shrink-0 sm:w-[166px]">
    <button onClick={() => onOpen(item)} className="relative block aspect-[2/3] w-full overflow-hidden rounded-xl bg-[#201d2a] text-left ring-1 ring-white/5 transition duration-300 hover:-translate-y-1 hover:ring-violet-400/60">
      {item.poster ? <img src={item.poster} alt={item.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/> : <div className="grid h-full place-items-center p-3 text-center text-sm text-white/40">{item.title}</div>}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10 opacity-70"/>
      <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-1 text-[11px] font-semibold">{item.year || "—"}</span>
      <span className="absolute right-2 top-2 rounded-md bg-black/60 px-2 py-1 text-[11px]">★ {Number(item.rating || 0).toFixed(1)}</span>
      <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100"><span className="grid h-11 w-11 place-items-center rounded-full bg-accent shadow-xl"><Play size={18} fill="currentColor"/></span></span>
    </button>
    <div className="mt-2 flex items-start gap-2"><button onClick={() => onOpen(item)} className="min-w-0 flex-1 truncate text-left text-sm font-semibold hover:text-violet-300">{item.title}</button><button title={saved ? "Remover da biblioteca" : "Adicionar à biblioteca"} onClick={() => onToggleSave(item)} className="text-white/40 hover:text-violet-300">{saved ? <Check size={16}/> : <Plus size={16}/>}</button></div>
  </article>;
}