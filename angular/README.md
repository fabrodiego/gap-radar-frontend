# GapRadar: front em Angular

O front novo do GapRadar, em Angular 22 (componentes standalone, signals, sem zone.js). Nasce ao lado do React, que segue no ar até a paridade das telas; quando houver paridade, o Dockerfile e o CI passam a usar esta pasta e o React sai.

Precisa de Node 22.22 ou mais novo.

```bash
cd angular
npm ci
npm start          # http://localhost:4200, com /api indo para a API em localhost:8080 (proxy.conf.json)
npm test           # testes (Vitest)
npm run build      # gera dist/gap-radar/browser, com o service worker (PWA)
```

## Estrutura

| Pasta | O que tem |
|---|---|
| `src/app/app.*` | Casca: topo, navegação (embaixo no celular) e rotas |
| `src/app/pages/<tela>` | Uma pasta por tela: login, feed, detalhe, match-candidaturas, perfis, colar-vaga, relatorio, dashboard, coleta |
| `src/app/shared` | O que as telas dividem: segmentos, interceptor da sessão, esqueleto |
| `src/app/api` | Cliente tipado **gerado** do OpenAPI da API. Não edite à mão |
| `openapi/gap-radar.json` | Cópia do OpenAPI (`/v3/api-docs`) usada para gerar o cliente |

## Cliente da API

O contrato é o OpenAPI da API. Quando a API mudar:

```bash
curl -s https://api-gap-radar.fabrodiego.com/v3/api-docs > openapi/gap-radar.json
npm run api:gerar
```

O `api:gerar` passa antes pelo `openapi/normalizar.mjs`: tira o `servers` (front e API no mesmo domínio, caminhos relativos) e troca o tipo `*/*` que o springdoc publica por `application/json`, senão o cliente leria as respostas como Blob.

## PWA

`ngsw-config.json` guarda a casca e os ícones; as chamadas `/api` nunca vão para o cache. O manifesto e os ícones são os mesmos do app atual, para o atalho no iPhone continuar igual.
