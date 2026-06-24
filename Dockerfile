# ============================================================
#  Gestor de Frota — imagem de produção (multi-stage)
#  Build do Vite + serve estático com Nginx (porta 80)
# ============================================================

# ---------- Stage 1: build ----------
FROM node:20-alpine AS build
WORKDIR /app

# Vite injeta variáveis VITE_* no BUILD (são embutidas no bundle).
# Passe via --build-arg ou via docker-compose `args`.
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

# Cache de dependências
COPY package.json package-lock.json* ./
RUN npm ci || npm install

# Código + build
COPY . .
RUN npm run build

# ---------- Stage 2: runtime ----------
FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

# Sem HEALTHCHECK aqui: o Easypanel/Traefik faz o próprio check via HTTP.
# Um HEALTHCHECK falho mantém o container "unhealthy" e o Easypanel
# fica amarelo indefinidamente mesmo com o nginx servindo normalmente.

CMD ["nginx", "-g", "daemon off;"]
