# FrostStream — Central de mídia

Projeto React + Vite + Tailwind CSS com catálogo modular por manifestos JSON.

## Requisitos
- Node.js 20 LTS ou superior
- npm

## Executar
```bash
npm install
npm run dev
```
Abra o endereço mostrado pelo Vite (normalmente http://localhost:5173).

## Build de produção
```bash
npm run build
npm run preview
```

## Estrutura
```text
froststream-media-center/
├── public/
│   └── addons/
│       ├── public-domain.json
│       └── trailers.json
├── src/
│   ├── components/
│   │   ├── AddonManager.jsx
│   │   ├── MediaCard.jsx
│   │   ├── MediaDetails.jsx
│   │   ├── MediaRow.jsx
│   │   ├── Player.jsx
│   │   └── Sidebar.jsx
│   ├── data/demoCatalog.js
│   ├── services/
│   │   ├── addonService.js
│   │   └── tmdb.js
│   ├── utils/storage.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

## Manifesto de add-on
Um manifesto precisa ter `id`, `name` e `catalogs`. Cada catálogo contém `items`.
Cada item pode fornecer `title`, `type`, `year`, `rating`, `genres`, `poster`,
`backdrop`, `overview`, `cast` e `streams`. Cada stream deve ter `name`, `url`,
`type` (`mp4` ou `hls`) e, opcionalmente, `language`.

Exemplo:
```json
{
  "id": "com.exemplo.meu-catalogo",
  "name": "Meu catálogo",
  "version": "1.0.0",
  "description": "Conteúdo de exemplo",
  "catalogs": [{
    "type": "movie",
    "id": "meus-filmes",
    "name": "Meus filmes",
    "items": [{
      "id": "filme-01",
      "type": "movie",
      "title": "Meu vídeo",
      "year": 2025,
      "rating": 8,
      "genres": ["Drama"],
      "poster": "https://servidor.exemplo/poster.jpg",
      "backdrop": "https://servidor.exemplo/fundo.jpg",
      "overview": "Descrição do título.",
      "cast": ["Pessoa 1"],
      "streams": [{
        "name": "Minha fonte autorizada",
        "url": "https://servidor.exemplo/video.mp4",
        "type": "mp4",
        "language": "PT"
      }]
    }]
  }]
}
```

## Adicionar add-on
1. Abra a aba **Add-ons**.
2. Cole a URL pública HTTPS de um manifesto JSON.
3. O servidor que hospeda o JSON precisa permitir CORS para a origem do site.
4. Ative/desative ou remova o add-on na lista.

Para testar sem hospedar, os dois manifestos de demonstração já são carregados de `public/addons/`.

## TMDB (opcional)
Crie `.env.local` na raiz:
```env
VITE_TMDB_API_KEY=sua_chave_tmdb
```
Reinicie `npm run dev`. A busca no TMDB usa a API de busca multi. Para produção,
não exponha uma chave privada no frontend: implemente um backend/proxy.

## Player e legendas
- MP4: `<video>` nativo.
- HLS: `hls.js` quando necessário; Safari pode reproduzir HLS nativamente.
- Legendas: botão Legendas aceita arquivos `.vtt` e `.srt` (SRT é convertido para WebVTT no navegador).
  O suporte mais confiável no elemento `<track>` é WebVTT (`.vtt`). Converta SRT
  para VTT se o navegador não aceitar o arquivo diretamente.

## Limitações e próximos passos para produção
- Este é um starter funcional de frontend, não um clone completo do protocolo Stremio.
- Os manifestos usam um esquema JSON simples próprio. Para compatibilidade real com
  add-ons Stremio, implemente o protocolo oficial de catálogo/meta/stream e suas rotas.
- Links remotos podem falhar por CORS, hotlink protection, codecs, DRM ou restrições
  do navegador. O app não contorna DRM, autenticação ou controles de acesso.
- A posição é salva no localStorage durante a reprodução e é usada como ponto inicial
  quando o usuário abre novamente o título e escolhe Assistir.
- Use somente fontes de vídeo e legendas que você possui ou tem autorização para acessar.
