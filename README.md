<div align="center">

<img src="public/pwa-192.png" width="120" alt="Ícone do Sofáflix">

# Sofáflix

**Filmes e séries na TV da sala, sem sair do sofá.**

App para TVs LG (webOS), feito para o controle remoto.

[![Licença: GPL-3.0](https://img.shields.io/badge/licen%C3%A7a-GPL--3.0-12b76a?style=flat-square)](LICENSE)
![webOS](https://img.shields.io/badge/webOS-22%2B-12b76a?style=flat-square)
![React](https://img.shields.io/badge/React-19-12b76a?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-12b76a?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-12b76a?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-12b76a?style=flat-square&logo=tailwindcss&logoColor=white)

</div>

![Home de filmes, na categoria Populares de 2026](docs/home.webp)

![Página do Dragon Ball Super, com os episódios e as versões](docs/serie.webp)

## O que ele faz

- 🍿 **Home por categorias**, com destaque no topo, e separada em filmes e séries
- ▶️ **Continuar assistindo** de onde parou, e lista de salvos
- ⏭️ **Pular abertura** e **próximo episódio** automático nos créditos
- 📺 **Séries por temporada**, com foto, nome e duração de cada episódio
- 🎭 **Elenco**, trailer e títulos parecidos na página de detalhes
- 💬 **Legendas e áudio** à escolha, com tamanho e posição ajustáveis
- 🎮 **Feito para o controle**: setas, OK e Voltar, e também o ponteiro do Magic Remote

## Como as peças se encaixam

O Sofáflix é a tela. Quem monta o catálogo e consegue o vídeo é o
**[Sofáserver](https://github.com/leosantosw/sofaserver/blob/main/README.pt-BR.md)**,
que você roda no seu computador ou num servidor.

```mermaid
flowchart LR
  trackers["Trackers"] -->|torrents| server["<b>Sofáserver</b>"]
  tmdb["TMDB"] -->|capas e sinopses| server
  server <-->|link do vídeo| debrid["TorBox"]
  server -->|catálogo pela API| app["<b>Sofáflix</b><br>TV LG"]
  debrid -->|vídeo| app
```

| Projeto | Papel | Onde roda |
|---|---|---|
| **Sofáflix** (este) | mostra o catálogo e toca o vídeo | na TV LG, ou no navegador |
| [Sofáserver](https://github.com/leosantosw/sofaserver/blob/main/README.pt-BR.md) | monta o catálogo, guarda as chaves e consegue o link do vídeo | no seu computador ou num servidor |

Sem o servidor o app abre, mas não tem o que mostrar. O app não hospeda nem inclui
nenhum conteúdo.

## Começando

### 1. O servidor

Precisa do Node 22 ou mais novo.

```bash
git clone https://github.com/leosantosw/sofaserver.git
cd sofaserver
npm install
npm run build
cp .env.example .env
npm run keygen           # cole a SECRETS_KEY gerada no .env
npm run serve            # painel em http://localhost:3000/admin
```

No painel, cadastre a chave da TMDB e o token da TorBox, gere o `API_TOKEN` em
*Configurações → Acesso* e rode *Atualizar catálogo*. O passo a passo está no
[README do Sofáserver](https://github.com/leosantosw/sofaserver/blob/main/README.pt-BR.md#começando).

### 2. O app

```bash
git clone https://github.com/leosantosw/sofaflix.git
cd sofaflix
npm install
cp .env.example .env     # preencha o endereço e o token do servidor
npm run dev              # http://localhost:5173
```

| Variável | O quê |
|---|---|
| `VITE_API_URL` | endereço do Sofáserver: `http://localhost:3000` no navegador do mesmo PC; para a TV, o IP dele na rede, como `http://192.168.0.10:3000` |
| `VITE_API_TOKEN` | o `API_TOKEN` gerado no painel; obrigatório |

> [!WARNING]
> O endereço e o token vão **dentro do app** na hora do build. Não publique o `.ipk`
> nem a pasta `dist/`: quem tiver um dos dois consegue ler o seu token.

No computador, setas, Enter e Esc fazem o papel do controle. O navegador não toca
vários formatos comuns, como HEVC e áudio Dolby ou DTS: o vídeo falha ou fica mudo.
Nesse caso, use **Abrir no VLC**, no player: baixa um `.m3u` que continua de onde você
parou. O link dentro dele é temporário; não compartilhe o arquivo.

### 3. Na TV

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
| Abertura | logo e nome do app enquanto a home carrega: `splash.png` (mostrada pela TV) e a mesma arte no `index.html`, que some quando a lista está pronta |
| Home | menu lateral com **Filmes** e **Séries**; linhas por categoria (novidades, melhores notas e uma por gênero) e o título em foco em destaque no topo, com gêneros, nota e sinopse. Cada linha carrega mais conforme o foco anda |
| Buscar | teclado e gêneros, do lançamento mais recente ao mais antigo. O ícone de download na capa marca o que precisa baixar antes |
| Filme | sinopse, nota e gêneros; *Assistir* toca a melhor cópia (em cache, depois dublada ou dual áudio, depois a que cabe na conexão), *Mais opções* lista todas e, abaixo, vêm o elenco e *Mais como este*, com filmes parecidos |
| Série | botões em linha, abas por temporada e os episódios em cartões com foto, nome e duração. OK toca a melhor cópia (na hora, dublada, que cabe na conexão) e, com mais de uma, *N versões* abre a lista para trocar. Pacote de temporada vira os episódios já lançados; sem a lista da TMDB, fica o cartão *Temporada completa*. Abaixo, ▼ mostra o elenco |
| Assistir | pede o vídeo ao debrid do servidor. Em cache, abre na hora; se não, mostra o download e abre sozinho quando termina. Em segundo plano, o título ganha o botão *Ver progresso*, com a porcentagem. Só pede confirmação se for gastar ratio (tracker privado, fora do cache e sem freeleech) |
| Trailer | botão *Trailer* no detalhe: toca o vídeo do YouTube dentro do app, com os mesmos controles do player |
| Player | OK pausa, ◀ ▶ voltam/avançam 10 s, ▼ leva aos botões de legenda, áudio e ajustes da legenda, Voltar sai. Se a cópia não tem som compatível, o vídeo pausa e oferece *Trocar versão*. Em série, *Pular abertura* e, nos créditos, *Próximo episódio*, que começa sozinho em 10 s (Voltar cancela) |

O link do vídeo nunca é guardado: ele expira, então cada vez que você assiste o
app pede um novo.

<details>
<summary><b>Abertura e créditos</b></summary>
<br>

*Pular abertura* aparece com o vídeo já tocando, até 15 s antes dela. Quando um episódio começa a partir do anterior, a abertura é pulada sozinha. O link do próximo é pedido
assim que os créditos começam (`src/lib/preparedStream.ts`). Os tempos vêm do servidor (`/api/series/:id/segments`) e as regras ficam em
`src/lib/skip.ts`. A contagem só acontece quando os créditos vão até o fim do episódio: havendo cena depois,
o botão é *Pular créditos*; sem marcação, ou se o vídeo tiver outra duração, *Próximo episódio* aparece nos
últimos 20 s e o próximo só começa quando o atual termina.

</details>

<details>
<summary><b>Conexão e buffer</b></summary>
<br>

O player mede a velocidade enquanto o buffer enche e guarda a média por 3 dias
(`src/lib/connection.ts`). Com ela, *Assistir* escolhe a maior cópia que roda com folga: menor na
conexão lenta, maior na rápida, até 20 Mbps (uns 18 GB em 2 h). Cópia 4K fica por
último: a TV Full HD não abre. A reserva antes de tocar também
se adapta (`src/lib/reserve.ts`): 2 s quando sobra conexão e até 10 s quando falta, sem passar do que
cabe na memória da TV. Os limites ficam em `src/config.ts`.

</details>

<details>
<summary><b>Legendas</b></summary>
<br>

O menu junta duas origens: as embutidas no vídeo, que a TV só mostra
pelo serviço `com.webos.media` (não aparecem em `video.textTracks`), e os `.srt`/`.vtt`
do torrent, que o servidor manda em `subtitles` e entram como `<track>`. Se o arquivo
não puder ser baixado pelo app, a TV baixa por conta própria. A TV desenha a embutida
com escala própria, então cada nível de tamanho e posição em `src/lib/subtitles/style.ts`
tem dois valores: `css` e `native` (em posição, `native` maior sobe a legenda). Ela só
informa o idioma da faixa: com duas em português, o menu numera. Legenda em imagem
(PGS/VobSub) e `.ass` não são suportadas.

</details>

<details>
<summary><b>Navegação pelo controle</b></summary>
<br>

Setas movem o foco; ◀ no começo de uma linha abre o menu lateral,
▶ volta ao conteúdo. A home lembra onde você estava em Filmes e em Séries.

`src/navigation/layoutAdapter.ts` mede os itens focáveis no lugar da biblioteca de
navegação, que recalculava a posição de cada pôster subindo a página inteira.

</details>

<details>
<summary><b>Trailer</b></summary>
<br>

O YouTube recusa tocar vídeo embutido numa página aberta como arquivo local
(erro 153), e o app na TV é sempre `file://`. Por isso o trailer toca dentro de
`public/trailer.html`, servida por http: no PC pelo próprio Vite, na TV por um
serviço do app (`service/`, porta 8931) que vai no mesmo `.ipk`. O app conversa
com a página por `postMessage` e desenha os próprios controles.

</details>

<details>
<summary><b>Home que abre na hora</b></summary>
<br>

A última home fica guardada na TV (`src/lib/homeCache.ts`) e aparece na hora; a lista
nova chega por trás e só troca o que está na tela se o título em foco continuar no
mesmo lugar. Senão, vale na próxima abertura.

</details>

<details>
<summary><b>Por que Vite com vite-plugin-singlefile</b></summary>
<br>

A TV abre o app como arquivo local (`file://`), e o Chromium dela recusa
carregar scripts de módulo do disco. O plugin embute JS e CSS dentro do
`index.html`, e o problema some. O build mira o Chromium 87 (webOS 22, TVs de
2022 em diante) e por isso usa o Tailwind 3: o 4 exige Chromium 111.

</details>

## Tecnologias

React 19, TypeScript, Vite e Tailwind CSS 3, com navegação por
[Norigin Spatial Navigation](https://github.com/NoriginMedia/norigin-spatial-navigation)
e as ferramentas oficiais da LG ([`@webos-tools/cli`](https://www.npmjs.com/package/@webos-tools/cli)).

## Estrutura

```
docs/              imagens deste README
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
├─ lib/            episódios por temporada, escolha da cópia, conexão e reserva do vídeo, home guardada, formatação e medidas do layout
├─ navigation/     teclas do controle, Voltar, chaves de foco, medidas para o foco e memória da home
├─ components/     menu, pôster, linha, cópias, temporadas, episódios, overlays
│  └─ player/      controles do player: barra, botões, menus de legenda e áudio, tela de erro
└─ screens/        Home, Filme, Série e Player
```

## Aviso

O Sofáflix é só a interface e o servidor é só um indexador. Nenhum vídeo é
armazenado ou distribuído por este projeto.

## Créditos

Capas, sinopses, elenco e fotos vêm da [TMDB](https://www.themoviedb.org), e os
tempos de abertura e créditos, do [TheIntroDB](https://theintrodb.org). Este projeto
usa a API da TMDB, mas não é endossado nem certificado por ela.

## Licença

[GPL-3.0](LICENSE) © leosantosw
