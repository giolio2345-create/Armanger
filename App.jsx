import { useEffect, useMemo, useState } from "react";
import { Search, Bell, SlidersHorizontal, Play, Plus, Sparkles, Film, Tv, Puzzle, Settings } from "lucide-react";
import Sidebar from "./components/Sidebar";
import MediaRow from "./components/MediaRow";
import AddonManager from "./components/AddonManager";
import MediaDetails from "./components/MediaDetails";
import Player from "./components/Player";
import { demoCatalog } from "./data/demoCatalog";
import { loadBuiltinAddons, loadAddonFromUrl, collectAddonItems } from "./services/addonService";
import { readStore, writeStore } from "./utils/storage";
import { searchTmdb } from "./services/tmdb";

export default function App() {
  const [page, setPage] = useState("home");
  const [addons, setAddons] = useState(() => readStore("addons", []));
  const [items, setItems] = useState(demoCatalog);
  const [selected, setSelected] = useState(null);
  const [player, setPlayer] = useState(null);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const [genre, setGenre] = useState("all");
  const [tmdbResults, setTmdbResults] = useState([]);
  const [tmdbError, setTmdbError] = useState("");
  const [saved, setSaved] = useState(() => readStore("library", []));
  const [history, setHistory] = useState(() => readStore("history", {}));

  useEffect(() => {
    if (!addons.length) loadBuiltinAddons().then(data => setAddons(data)).catch(console.error);
  }, []);
  useEffect(() => { if (addons.length) { writeStore("addons", addons); setItems([...demoCatalog, ...collectAddonItems(addons)]); } }, [addons]);
  useEffect(() => writeStore("library", saved), [saved]);
  useEffect(() => writeStore("history", history), [history]);

  const uniqueItems = useMemo(() => Array.from(new Map(items.map(item => [item.id, item])).values()), [items]);
  const savedIds = saved.map(x => x.id);
  const filtered = useMemo(() => uniqueItems.filter(item => {
    const matchesText = `${item.title} ${(item.genres || []).join(" ")}`.toLowerCase().includes(query.toLowerCase());
    const matchesYear = year === "all" || String(item.year) === year;
    const matchesGenre = genre === "all" || (item.genres || []).includes(genre);
    return matchesText && matchesYear && matchesGenre;
  }), [uniqueItems, query, year, genre]);
  const genres = [...new Set(uniqueItems.flatMap(x => x.genres || []))].sort();
  const years = [...new Set(uniqueItems.map(x => x.year).filter(Boolean))].sort((a,b)=>b-a);

  function toggleSave(item) { setSaved(prev => prev.some(x => x.id === item.id) ? prev.filter(x => x.id !== item.id) : [...prev, item]); }
  async function addAddon(url) { const addon = await loadAddonFromUrl(url); if (addons.some(x => x.id === addon.id)) throw new Error("Esse add-on já está instalado."); setAddons(prev => [...prev, addon]); }
  function playStream(stream, item) { setPlayer({ stream, item, initialTime: history[item.id]?.seconds || 0 }); }
  function recordProgress(seconds) { if (!player) return; setHistory(prev => ({ ...prev, [player.item.id]: { item: player.item, seconds, updatedAt: Date.now() } })); }
  async function runTmdbSearch() {
    setTmdbError(""); if (!query.trim()) { setTmdbResults([]); return; }
    try { setTmdbResults(await searchTmdb(query)); } catch (e) { setTmdbError(e.message); setTmdbResults([]); }
  }
  const continueItems = Object.values(history).filter(x => x.seconds > 10).sort((a,b)=>b.updatedAt-a.updatedAt).map(x => ({...x.item, progressSeconds:x.seconds}));
  const hero = uniqueItems.find(x => x.id === "demo-interstellar") || uniqueItems[0];

  return <div className="min-h-screen bg-ink text-white">
    <Sidebar page={page} setPage={setPage}/>
    <main className="min-h-screen md:ml-[238px]">
      {selected ? <MediaDetails item={selected} onBack={() => setSelected(null)} onPlay={playStream} onToggleSave={toggleSave} saved={savedIds.includes(selected.id)} resumeSeconds={history[selected.id]?.seconds || 0}/> : <>
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-white/5 bg-[#0b0a0f]/85 px-5 py-4 backdrop-blur-xl md:px-8">
          <div className="relative max-w-xl flex-1"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" size={18}/><input value={query} onChange={e => {setQuery(e.target.value); setPage("discover");}} onKeyDown={e => e.key === "Enter" && runTmdbSearch()} placeholder="Buscar filmes, séries..." className="field !rounded-full !py-3 !pl-11"/></div>
          <button onClick={() => setPage("addons")} className="hidden rounded-full border border-white/10 p-3 text-white/50 hover:text-white sm:block"><Bell size={18}/></button>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-700 text-xs font-bold">FS</div>
        </header>
        <div className="px-5 py-6 pb-24 md:px-8 md:pb-6">
          {page === "home" && <>
            <section className="relative mb-10 min-h-[350px] overflow-hidden rounded-3xl border border-white/5 bg-[#1b1726] md:min-h-[410px]">
              <img src={hero?.backdrop || hero?.poster} className="absolute inset-0 h-full w-full object-cover opacity-45" /><div className="absolute inset-0 bg-gradient-to-r from-[#0b0a0f] via-[#0b0a0f]/75 to-transparent"/><div className="absolute inset-0 bg-gradient-to-t from-[#0b0a0f] via-transparent to-transparent"/>
              <div className="relative flex min-h-[350px] max-w-2xl flex-col justify-end p-7 md:min-h-[410px] md:p-10"><div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-violet-300"><Sparkles size={14}/> Destaque da semana</div><h1 className="text-4xl font-black tracking-tight md:text-6xl">{hero?.title || "Explore sua mídia"}</h1><p className="mt-4 line-clamp-3 max-w-xl text-sm leading-6 text-white/65">{hero?.overview}</p><div className="mt-6 flex flex-wrap gap-3"><button onClick={() => setSelected(hero)} className="btn-primary"><Play size={17} fill="currentColor"/> Assistir</button><button onClick={() => toggleSave(hero)} className="btn-muted"><Plus size={17}/> Adicionar à Biblioteca</button></div></div>
            </section>
            <MediaRow title="Continuar assistindo" items={continueItems} onOpen={setSelected} savedIds={savedIds} onToggleSave={toggleSave}/>
            <MediaRow title="Filmes em alta" items={uniqueItems.filter(x=>x.type==="movie").slice(0,12)} onOpen={setSelected} savedIds={savedIds} onToggleSave={toggleSave}/>
            <MediaRow title="Séries populares" items={uniqueItems.filter(x=>x.type==="series")} onOpen={setSelected} savedIds={savedIds} onToggleSave={toggleSave}/>
          </>}
          {page === "discover" && <><div className="mb-7"><h1 className="text-2xl font-bold">Descobrir</h1><p className="mt-1 text-sm text-white/40">Explore os catálogos dos seus add-ons.</p></div>
            <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_180px_180px_auto]"><select className="field" value={genre} onChange={e=>setGenre(e.target.value)}><option value="all">Todos os gêneros</option>{genres.map(g=><option key={g}>{g}</option>)}</select><select className="field" value={year} onChange={e=>setYear(e.target.value)}><option value="all">Todos os anos</option>{years.map(y=><option key={y}>{y}</option>)}</select><button onClick={()=>{setGenre("all");setYear("all");setQuery("");setTmdbResults([]);}} className="btn-muted justify-center"><SlidersHorizontal size={16}/> Limpar</button><button onClick={runTmdbSearch} className="btn-primary justify-center">Buscar no TMDB</button></div>
            {tmdbError && <p className="mb-4 text-sm text-amber-300">{tmdbError}</p>}
            {tmdbResults.length > 0 && <MediaRow title="Resultados TMDB" items={tmdbResults} onOpen={setSelected} savedIds={savedIds} onToggleSave={toggleSave}/>}
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{filtered.map(item=><div key={item.id}><button onClick={()=>setSelected(item)} className="aspect-[2/3] w-full overflow-hidden rounded-xl bg-panel"><img src={item.poster} className="h-full w-full object-cover" /></button><div className="mt-2 flex justify-between gap-2"><button onClick={()=>setSelected(item)} className="truncate text-left text-sm font-semibold">{item.title}</button><span className="text-xs text-white/40">{item.year}</span></div></div>)}</div>
          </>}
          {page === "library" && <><h1 className="mb-2 text-2xl font-bold">Minha Biblioteca</h1><p className="mb-7 text-sm text-white/40">Seus títulos salvos neste dispositivo.</p>{saved.length ? <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{saved.map(item=><div key={item.id}><button onClick={()=>setSelected(item)} className="aspect-[2/3] w-full overflow-hidden rounded-xl"><img src={item.poster} className="h-full w-full object-cover"/></button><div className="mt-2 text-sm font-semibold">{item.title}</div></div>)}</div> : <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center text-sm text-white/40">Sua biblioteca está vazia. Abra um título e adicione-o à biblioteca.</div>}</>}
          {page === "addons" && <AddonManager addons={addons} onToggle={id=>setAddons(prev=>prev.map(a=>a.id===id?{...a,enabled:!a.enabled}:a))} onAdd={addAddon} onRemove={id=>setAddons(prev=>prev.filter(a=>a.id!==id))}/>}
          {page === "settings" && <div className="max-w-2xl"><h1 className="mb-2 text-2xl font-bold">Configurações</h1><p className="mb-8 text-sm text-white/40">Preferências locais da central de mídia.</p><div className="glass rounded-2xl p-5"><h2 className="font-semibold">Armazenamento</h2><p className="mt-2 text-sm leading-6 text-white/45">Biblioteca, add-ons instalados e progresso são armazenados no localStorage deste navegador. Limpar os dados do site remove essas informações.</p><button onClick={()=>{if(confirm("Apagar biblioteca e histórico deste dispositivo?")){setSaved([]);setHistory({});}}} className="mt-4 rounded-xl border border-rose-400/20 px-4 py-2 text-sm text-rose-300 hover:bg-rose-400/10">Limpar biblioteca e histórico</button></div><div className="glass mt-4 rounded-2xl p-5"><h2 className="font-semibold">Integração TMDB</h2><p className="mt-2 text-sm text-white/45">Opcional: adicione VITE_TMDB_API_KEY ao arquivo .env.local e reinicie o servidor.</p></div></div>}
        </div>
      </>}
    </main>
    {player && <Player stream={player.stream} title={player.item.title} initialTime={player.initialTime} onClose={()=>setPlayer(null)} onProgress={recordProgress}/>}
    <div className="fixed bottom-4 right-4 z-20 flex gap-2 md:hidden">{[["home",Film],["discover",Search],["library",Tv],["addons",Puzzle],["settings",Settings]].map(([id,Icon])=><button key={id} onClick={()=>{setPage(id);setSelected(null);}} className={`rounded-xl p-3 shadow-xl ${page===id?"bg-accent":"glass"}`}><Icon size={18}/></button>)}</div>
  </div>;
}