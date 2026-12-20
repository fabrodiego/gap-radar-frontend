# GapRadar (frontend)

Eu uso o GapRadar para achar vagas de tecnologia e ver, em cada uma, o que me falta aprender. A tela mostra o feed por segmento, o match de cada pessoa com a vaga, os gaps de skills, os perfis e o dashboard. Ela foi pensada para o celular.


## Stack
Angular 22 (componentes standalone, signals, sem zone.js), TypeScript e PWA com o service worker do Angular. O cliente da API é gerado do OpenAPI. Tema escuro com ciano, sem dependência de biblioteca de gráficos. O app fica em `angular/` (detalhes em `angular/README.md`).

A versão antiga em React (pasta `src/` na raiz) não vai mais para a imagem e sai num PR próprio.

## Rodar
Precisa do Node 22.22 ou mais novo.
```
cd angular
npm ci
npm start      # http://localhost:4200, com /api apontando para http://localhost:8080
npm test
npm run build  # gera dist/gap-radar/browser
```

## Docker
```
docker build -t gap-radar-frontend .
docker run --rm -p 8080:8080 gap-radar-frontend
```
A imagem builda o Angular e serve `dist/gap-radar/browser` com nginx, como usuário não-root, e responde `/healthz`. O `index.html` e os arquivos do service worker vão sem cache; os arquivos com hash no nome têm cache de um ano.

## Autores

Projeto desenvolvido em conjunto por **[Diego Fabro](https://github.com/fabrodiego)** e **[Rafael Gutubir](https://github.com/gutubir)**.

A base original — a coleta de vagas, a classificação por perfil e a própria ideia do radar — foi criada pelo **[Rafael Gutubir](https://github.com/gutubir)**. A partir dela, evoluímos juntos o projeto para o GapRadar. Este repositório é a interface web e o app do iPhone.
