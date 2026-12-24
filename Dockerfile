FROM dhi.io/node:24-alpine3.23-dev AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund

COPY babel.config.js tsconfig.json webpack.config.js postcss.config.js ./
COPY public public
COPY src src
COPY bin bin

RUN npm run build && npm prune --omit=dev --ignore-scripts --no-audit --no-fund

FROM dhi.io/node:24-alpine3.23 AS runtime

ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/src/server.min.js ./src/server.min.js
COPY --from=build /app/public ./public
COPY src/pages ./src/pages

EXPOSE 8005
USER 1000
CMD ["node", "./src/server.min.js"]
