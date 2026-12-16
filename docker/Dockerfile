# syntax=docker/dockerfile:1.6

############################
# 1) Build stage (Node)
############################
FROM node:20-alpine AS build
WORKDIR /app

# Install deps (support npm/pnpm/yarn selon lockfile)
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN \
    if [ -f package-lock.json ]; then npm ci; \
    elif [ -f pnpm-lock.yaml ]; then corepack enable && pnpm i --frozen-lockfile; \
    elif [ -f yarn.lock ]; then yarn --frozen-lockfile; \
    else npm i; fi

# Build
COPY . .
RUN npm run build

############################
# 2) Serve stage (Nginx)
############################
FROM nginx:alpine AS serve

# Optional labels (tu peux lire ces args au build)
ARG VERSION=dev
ARG BUILD_DATE=unknown
LABEL org.opencontainers.image.version=$VERSION \
    org.opencontainers.image.created=$BUILD_DATE

# Notes en Markdown et llms.txt (site/plugins/markdown-export.ts) : affichés en texte UTF-8,
# ni téléchargés (nginx ne connaît pas .md) ni lus en Latin-1 (.txt servi sans charset).
# Fichier à part dans conf.d, inclus dans le bloc http après mime.types.
COPY <<'NGINX' /etc/nginx/conf.d/markdown.conf
types {
    text/markdown md;
}
charset utf-8;
# Valeurs par défaut de nginx, plus text/markdown
charset_types text/xml text/plain text/vnd.wap.wml application/javascript application/rss+xml text/markdown;
NGINX

# Static site
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80
