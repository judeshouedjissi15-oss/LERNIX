FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY index.html lernix.html ./
COPY assets ./assets
COPY css ./css
COPY js ./js
COPY tools ./tools

ENV HOST=0.0.0.0
ENV PORT=8000
ENV NODE_ENV=production

EXPOSE 8000

RUN npm run check && mkdir -p /app/data && chown -R node:node /app

USER node

CMD ["node", "tools/server.js"]
