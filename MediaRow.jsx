import MediaCard from "./MediaCard";
export default function MediaRow({ title, items, onOpen, savedIds, onToggleSave }) {
  if (!items?.length) return null;
  return <section className="mb-9"><div className="mb-4"><h2 className="text-lg font-bold tracking-tight">{title}</h2></div><div className="flex gap-4 overflow-x-auto pb-3">{items.map(item => <MediaCard key={item.id} item={item} onOpen={onOpen} saved={savedIds.includes(item.id)} onToggleSave={onToggleSave}/>)}</div></section>;
}