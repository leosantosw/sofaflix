# Sofáflix

App para TVs LG (webOS) que navega e toca os filmes e séries do
[tracker-indexer](https://github.com/leosantosw/tracker-indexer). Roda no navegador do computador para
desenvolver e vira um `.ipk` para instalar na TV.

**Stack:** Vite + React + TypeScript, Tailwind CSS 3, navegação por controle com
[Norigin Spatial Navigation](https://github.com/NoriginMedia/norigin-spatial-navigation)
e as ferramentas oficiais da LG ([`@webos-tools/cli`](https://www.npmjs.com/package/@webos-tools/cli)).

## Rodando no computador

Precisa do tracker-indexer no ar (`npm run serve` lá).

```bash
npm install
cp .env.example .env     # ajuste VITE_API_URL e VITE_API_TOKEN (obrigatório)
npm run dev              # http://localhost:5173
```

Setas, Enter e Esc fazem o papel do controle. O mouse também funciona, como o
ponteiro do Magic Remote.

No computador o navegador não toca MKV, HEVC nem áudio AC3 — a maioria dos
releases. Para testar o player de verdade, use a TV.

## Instalando na TV

Uma vez só:

1. Na TV, instale o app **Developer Mode** (LG Content Store), entre com uma
   conta LG developer e ligue o *Dev Mode Status* e o *Key Server*.
2. Cadastre a TV: `npx ares-setup-device` → *add*, nome `tv`, IP da TV,
   porta `9922`, usuário `prisoner`.
3. Pegue a chave: `npx ares-novacom --device tv --getkey` (use a passphrase que
   aparece no app Developer Mode).

A cada versão:

```bash
npm run tv:deploy    # build, envio por SSH, instalação e abertura do app
```

Ou passo a passo:

```bash
npm run package      # gera out/com.trackerindexer.tv_1.0.0_all.ipk
npm run tv:install
npm run tv:launch
npm run tv:inspect   # DevTools do app rodando na TV
```

O `tv:deploy` usa o `ssh` do sistema e a TV cadastrada como `tv` no `ares`. Serve de
alternativa quando o `tv:install` falha com `Unable to exec`.

No `.env` da TV, `VITE_API_URL` precisa do **IP do PC** na rede
(`http://192.168.0.10:3000`), nunca `localhost` — para a TV, localhost é ela
mesma. O endereço e o token entram no app na hora do build: mudou, gere o
`.ipk` de novo.

## Como funciona

| Tela | O quê |
|---|---|
| Abertura | logo do app enquanto a home carrega: `splash.png` (mostrada pela TV) e a mesma arte no `index.html`, que some quando a lista está pronta |
| Home | menu lateral com **Filmes** e **Séries**; linhas por categoria (novidades, melhores notas e uma por gênero) e o título em foco em destaque no topo, com gêneros, nota e sinopse. Cada linha carrega mais conforme o foco anda |
| Filme | sinopse, nota e gêneros; *Assistir* toca a melhor cópia (em cache, depois dublada ou dual áudio, depois 1080p), *Mais opções* lista todas e, abaixo, vêm o elenco e *Mais como este*, com filmes parecidos |
| Série | botões em linha, abas por temporada e os episódios em cartões com foto, nome e duração. OK toca a melhor cópia (na hora, dublada, 1080p) e, com mais de uma, *N versões* abre a lista para trocar. Pacote de temporada vira os episódios já lançados; sem a lista da TMDB, fica o cartão *Temporada completa*. Abaixo, ▼ mostra o elenco |
| Assistir | pede o vídeo ao debrid do servidor. Em cache, abre na hora; se não, mostra o download e abre sozinho quando termina |
| Trailer | botão *Trailer* no detalhe: toca o vídeo do YouTube dentro do app, com os mesmos controles do player |
| Player | OK pausa, ◀ ▶ voltam/avançam 10 s, ▼ leva aos botões de legenda, áudio e ajustes da legenda, Voltar sai. Em série, *Pular abertura* e, nos créditos, *Próximo episódio*, que começa sozinho em 10 s (Voltar cancela) |

O link do vídeo nunca é guardado: ele expira, então cada vez que você assiste o
app pede um novo.

**Abertura e créditos.** *Pular abertura* aparece com o vídeo já tocando, até 15 s antes dela. Quando um episódio começa a partir do anterior, a abertura é pulada sozinha. O link do próximo é pedido
assim que os créditos começam (`src/lib/preparedStream.ts`). Os tempos vêm do servidor (`/api/series/:id/segments`) e as regras ficam em
`src/lib/skip.ts`. A contagem só acontece quando os créditos vão até o fim do episódio: havendo cena depois,
o botão é *Pular créditos*; sem marcação, ou se o vídeo tiver outra duração, *Próximo episódio* aparece nos
últimos 20 s e o próximo só começa quando o atual termina.

**Legendas.** O menu junta duas origens: as embutidas no vídeo, que a TV só mostra
pelo serviço `com.webos.media` (não aparecem em `video.textTracks`), e os `.srt`/`.vtt`
do torrent, que o servidor manda em `subtitles` e entram como `<track>`. Se o arquivo
não puder ser baixado pelo app, a TV baixa por conta própria. A TV desenha a embutida
com escala própria, então cada nível de tamanho e posição em `src/lib/subtitles/style.ts`
tem dois valores: `css` e `native` (em posição, `native` maior sobe a legenda). Ela só
informa o idioma da faixa: com duas em português, o menu numera. Legenda em imagem
(PGS/VobSub) e `.ass` não são suportadas.

**Navegação.** Setas movem o foco; ◀ no começo de uma linha abre o menu lateral,
▶ volta ao conteúdo. A home lembra onde você estava em Filmes e em Séries.

### Por que Vite com `vite-plugin-singlefile`

A TV abre o app como arquivo local (`file://`), e o Chromium dela recusa
carregar scripts de módulo do disco. O plugin embute JS e CSS dentro do
`index.html`, e o problema some. O build mira o Chromium 87 (webOS 22, TVs de
2022 em diante) e por isso usa o Tailwind 3: o 4 exige Chromium 111.

### Trailer

O YouTube recusa tocar vídeo embutido numa página aberta como arquivo local
(erro 153), e o app na TV é sempre `file://`. Por isso o trailer toca dentro de
`public/trailer.html`, servida por http: no PC pelo próprio Vite, na TV por um
serviço do app (`service/`, porta 8931) que vai no mesmo `.ipk`. O app conversa
com a página por `postMessage` e desenha os próprios controles.

### Abertura e fluidez

A última home fica guardada na TV (`src/lib/homeCache.ts`) e aparece na hora; a lista
nova chega por trás e só troca o que está na tela se o título em foco continuar no
mesmo lugar. Senão, vale na próxima abertura.

`src/navigation/layoutAdapter.ts` mede os itens focáveis no lugar da biblioteca de
navegação, que recalculava a posição de cada pôster subindo a página inteira.

## Estrutura

```
public/            appinfo.json, ícones, abertura e trailer.html (a página-ponte do YouTube)
service/           serviço da TV que serve o trailer.html por http local
scripts/           empacotamento: junta o app e o serviço num .ipk só
src/
├─ main.tsx        inicia a navegação por controle e o React
├─ App.tsx         pilha de telas e o tipo escolhido no menu
├─ config.ts       endereço da API, token e ajustes de ritmo
├─ api/            catálogo (filmes e séries), debrid e tipos
├─ hooks/          catálogo por tipo, detalhe e o fluxo de assistir
│  └─ player/      vídeo, legendas, áudio, menu, teclas e visibilidade dos controles; ponte do trailer
├─ lib/            episódios por temporada, escolha da cópia, home guardada, formatação e medidas do layout
├─ navigation/     teclas do controle, Voltar, chaves de foco, medidas para o foco e memória da home
├─ components/     menu, pôster, linha, cópias, temporadas, episódios, overlays
│  └─ player/      controles do player: barra, botões, menus de legenda e áudio, tela de erro
└─ screens/        Home, Filme, Série e Player
```
