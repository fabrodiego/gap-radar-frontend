FROM node:22-alpine AS build
WORKDIR /app
COPY angular/package.json angular/package-lock.json ./
RUN npm ci
COPY angular/ .
RUN npm run build

FROM nginxinc/nginx-unprivileged:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/gap-radar/browser /usr/share/nginx/html
USER 101
EXPOSE 8080
