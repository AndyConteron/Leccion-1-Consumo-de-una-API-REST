# Etapa 1: compilar TypeScript a JavaScript
FROM node:20-alpine AS build
WORKDIR /app

COPY index.ts ./
RUN npm run build

# Etapa 2: servir los archivos estáticos con Nginx
FROM nginx:alpine

COPY index.html /usr/share/nginx/html/index.html
COPY styles.css /usr/share/nginx/html/styles.css
COPY --from=build /app/index.js /usr/share/nginx/html/index.js

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]