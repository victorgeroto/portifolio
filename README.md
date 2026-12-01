# Portfólio — Victor Toledo

Portfólio pessoal com **React (Vite + TypeScript + Tailwind)** no frontend e **Python (FastAPI)** no backend, que roda em **Docker**. Não precisa instalar Python nem criar `venv`.

```
portifolio/
├── docker-compose.yml       # sobe o backend em container
├── backend/                 # API em FastAPI
│   ├── Dockerfile
│   ├── app/
│   │   ├── data/portfolio.json   # TODO o conteúdo do site (PT/EN) — edite aqui
│   │   ├── routers/              # /api/portfolio, /api/github/*
│   │   ├── services/             # leitura do conteúdo + cliente do GitHub com cache
│   │   └── main.py
│   └── requirements.txt
└── frontend/                # React
    ├── public/              # curriculo.pdf e imagens dos projetos
    └── src/
        ├── components/      # TopBar, menu, CommandPalette, Hero, seções, TopoField (fundo)
        │   └── showroom/    # cena 3D da visualização 360° (boneco, mesa, celular, etapas)
        └── lib/             # i18n, hooks (tema, rolagem, toast), datas, chamadas à API
```

## Como rodar

Pré-requisitos: **Docker Desktop** (aberto) e **Node.js**.

**1. Backend** (na pasta do projeto):

```bash
docker compose up -d --build
```

**2. Frontend** (em outro terminal):

```bash
cd frontend
npm install        # só na primeira vez
npm run dev
```

Abra **http://localhost:5173**. O Vite repassa `/api` para o backend na porta 8000.

| Para quê | Comando |
| --- | --- |
| Ver os logs da API | `docker compose logs -f backend` |
| Parar o backend | `docker compose down` |
| Subir de novo (sem rebuild) | `docker compose up -d` |
| Documentação da API | http://127.0.0.1:8000/docs |

- **Recarga automática:** ao salvar arquivos em `backend/app/`, o container recarrega sozinho. Alterações no `portfolio.json` aparecem na hora, sem reiniciar.
- **Rebuild:** só é preciso `--build` quando mudar o `requirements.txt` ou o `Dockerfile`.
- **Variáveis opcionais:** no backend, `GITHUB_USERNAME` e `GITHUB_TOKEN` aumentam o limite de requisições da API do GitHub. O WhatsApp padrão fica em `backend/app/data/portfolio.json`; para sobrescrevê-lo em um ambiente específico, use `VITE_WHATSAPP_NUMBER` no arquivo `frontend/.env`, no formato internacional e somente com números (ex.: `5515999999999`).

> O frontend funciona mesmo sem o backend: ele embute o mesmo `portfolio.json` como
> fallback e, para os repositórios, consulta a API pública do GitHub direto.
> Então, para mexer só no visual, basta o `npm run dev`.

## Publicar

```bash
cd frontend && npm run build          # gera frontend/dist
```

`frontend/dist` é um site estático e pode ser publicado em Vercel, Netlify, GitHub Pages etc. Se a API não estiver no ar, o site usa o conteúdo embutido. Para publicar a API, use a imagem do `backend/Dockerfile`.

## Funcionalidades

- Coluna central com bordas e fundo animado de curvas de nível (reage ao mouse)
- Paleta preto · cinza · branco gelo · azul-escuro, com faixas invertidas (números) e cinza (contato)
- Hero com título direto, resumo da atuação e faixa de tecnologias rolando
- Seção "Como eu trabalho" e diagramas de arquitetura nos projetos
- Projetos em destaque com seletor no topo do card, navegação por abas e setas, e janela de detalhes
- **Visualização 360°** (Three.js): boneco 3D que mostra GreenAgri, Tech Week, CreatorFlow e a Iniciação Científica no celular, em pé, ou no monitor, sentado à mesa, por etapas e com fundo em malha. Os textos e as telas de cada projeto ficam em `frontend/src/components/showroom/data.ts`
- Paleta de comandos com **Ctrl+K**, idioma PT/EN e tema claro/escuro na barra do topo
- Experiência em abas, GitHub com estatísticas ao vivo, contato em estilo terminal
- Botão de currículo que baixa o `frontend/public/curriculo.pdf`

## Projetos em destaque

| Projeto | O que mostra | Telas |
| --- | --- | --- |
| **Iniciação Científica** | Experimento que compara três organizações internas da mesma aplicação monolítica (módulo único, camadas e Clean Architecture). O caderno de pesquisa traz pergunta, método e resultados medidos; a prévia mostra a interface web que reúne métricas, testes de carga e protocolo. | `frontend/public/projects/iniciacao-cientifica/` |
| **GreenAgri** | Gestão rural com React, Spring Boot, PWA offline e IoT | `frontend/public/projects/greenagri/` |
| **CreatorFlow** | SaaS financeiro para criadores MEI | `frontend/public/projects/creatorflow/` |
| **Tech Week SENAI** | Hotsite do evento (aparece na experiência e na visualização 360°) | `frontend/public/projects/techweek/` |

As capturas seguem o mesmo padrão: desktop em 1440×900 e mobile em 390×844 (@2x). As da Iniciação Científica são reais, tiradas do [protótipo da pesquisa](https://github.com/victorgeroto/iniciacao-cientifica-engenharia-de-software/tree/master/src/prototipo) rodando em Docker. Os números do caderno vêm de `data/tratado/` do mesmo repositório.

## Endpoints

| Rota | Descrição |
| --- | --- |
| `GET /api/health` | status |
| `GET /api/portfolio` | conteúdo completo (PT e EN) |
| `GET /api/portfolio?lang=pt` | conteúdo já resolvido para um idioma |
| `GET /api/github/profile` | perfil do GitHub |
| `GET /api/github/repos?limit=6` | repositórios recentes (cache de 15 min) |

## Editando o conteúdo

Tudo fica em `backend/app/data/portfolio.json`. Campos traduzidos usam `{ "pt": "...", "en": "..." }`.
Links dentro do "Sobre" usam a sintaxe `[texto](url)`. Para trocar o currículo, substitua `frontend/public/curriculo.pdf`.

Os textos de interface (botões, títulos de seção, o resumo do topo) ficam em `frontend/src/lib/i18n.tsx`.

## Fluxo de git

- `main` guarda a versão publicada. Trabalhe em branches `feature/<nome>` ou `fix/<nome>` e abra um pull request para `main`.
- Commits em inglês, no padrão [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description`.

| Tipo | Quando usar | Exemplo |
| --- | --- | --- |
| `feat` | nova funcionalidade ou conteúdo | `feat(projects): add research web interface preview` |
| `fix` | correção de bug ou de texto | `fix(showroom): keep step values on one line` |
| `docs` | só documentação | `docs: update README` |
| `chore` | configuração, dependências, build | `chore: add root gitignore` |
