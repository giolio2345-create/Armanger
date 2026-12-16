import { Home, Compass, Library, Puzzle, Settings, Clapperboard } from "lucide-react";
const links = [
  ["home", "Início", Home], ["discover", "Descobrir", Compass], ["library", "Biblioteca", Library],
  ["addons", "Add-ons", Puzzle], ["settings", "Configurações", Settings]
];
export default function Sidebar({ page, setPage }) {
  return <aside className="fixed inset-y-0 left-0 z-30 hidden w-[238px] flex-col border-r border-white/5 bg-[#0e0c14] px-5 py-7 md:flex">
    <div className="mb-12 flex items-center gap-3 px-2"><div className="grid h-10 w-10 place-items-center rounded-xl bg-accent"><Clapperboard size={22}/></div><div><div className="text-lg font-black tracking-tight">Frost<span className="text-violet-400">Stream</span></div><div className="text-[10px] uppercase tracking-[.24em] text-white/35">Media center</div></div></div>
    <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-white/30">Menu principal</div>
    <nav className="space-y-2">{links.map(([id, label, Icon]) => <button key={id} onClick={() => setPage(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${page === id ? "bg-accent/15 font-semibold text-violet-300" : "text-white/55 hover:bg-white/5 hover:text-white"}`}><Icon size={18}/>{label}{page === id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400"/>}</button>)}</nav>
    <div className="mt-auto rounded-2xl border border-white/5 bg-white/[.03] p-4"><div className="text-xs font-semibold">Sua central de mídia</div><p className="mt-2 text-xs leading-5 text-white/40">Catálogos e fontes organizados em um só lugar.</p><div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full w-2/3 rounded-full bg-accent"/></div></div>
  </aside>;
}