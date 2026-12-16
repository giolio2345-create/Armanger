// Adaptador opcional: configure VITE_TMDB_API_KEY no .env.local.
// A chave não deve ser publicada em repositório público; para produção, use um backend proxy.
const BASE = "https://api.themoviedb.org/3";
const IMAGE = "https://image.tmdb.org/t/p";
export async function searchTmdb(query, apiKey = import.meta.env.VITE_TMDB_API_KEY) {
  if (!apiKey) throw new Error("Configure VITE_TMDB_API_KEY para usar a busca TMDB.");
  const url = `${BASE}/search/multi?api_key=${encodeURIComponent(apiKey)}&language=pt-BR&query=${encodeURIComponent(query)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`TMDB HTTP ${response.status}`);
  const data = await response.json();
  return (data.results || []).filter(x => x.media_type === "movie" || x.media_type === "tv").map(x => ({
    id: `tmdb-${x.media_type}-${x.id}`, tmdbId: x.id, type: x.media_type === "tv" ? "series" : "movie",
    title: x.title || x.name, year: Number((x.release_date || x.first_air_date || "").slice(0,4)) || null,
    rating: x.vote_average, poster: x.poster_path ? `${IMAGE}/w500${x.poster_path}` : "",
    backdrop: x.backdrop_path ? `${IMAGE}/w1280${x.backdrop_path}` : "",
    overview: x.overview || "Sinopse indisponível.", genres: [], streams: [], cast: []
  }));
}