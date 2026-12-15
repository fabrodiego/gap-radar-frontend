# GapRadar (frontend)

Eu uso o GapRadar para achar vagas de tecnologia e ver, em cada uma, o que me falta aprender. A tela mostra o feed por segmento, o match de cada pessoa com a vaga, os gaps de skills, os perfis e o dashboard. Ela foi pensada para o celular.

Construí o projeto junto com o Rafael, que usa o app comigo e foi o segundo perfil que guiou o match.

## Stack
React 19, TypeScript e Vite. Tema escuro com ciano, sem dependência de biblioteca de gráficos.

## Rodar
```
npm ci
npm run dev    # http://localhost:5173, com /api apontando para http://localhost:8080
npm run build  # gera dist/
```

## Docker
```
docker build -t gap-radar-frontend .
docker run --rm -p 8080:8080 gap-radar-frontend
```
A imagem serve o `dist` com nginx, como usuário não-root, e responde `/healthz`.
