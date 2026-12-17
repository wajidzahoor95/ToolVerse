FROM node:22-alpine AS web
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client ./
RUN npm run build

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/src ./src
COPY --from=web /app/client/dist /app/client/dist
USER node
EXPOSE 5000
HEALTHCHECK CMD wget -qO- http://127.0.0.1:${PORT:-5000}/api/health || exit 1
CMD ["node","src/server.js"]
