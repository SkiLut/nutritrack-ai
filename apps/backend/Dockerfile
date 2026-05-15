FROM node:20-alpine AS deps
WORKDIR /repo
RUN apk add --no-cache openssl
COPY package.json package-lock.json* ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/backend/package.json apps/backend/package.json
RUN npm install --omit=dev --workspaces --include-workspace-root=false || \
    npm install --workspaces --include-workspace-root=false

FROM node:20-alpine AS build
WORKDIR /repo
RUN apk add --no-cache openssl
COPY . .
RUN npm install --workspaces --include-workspace-root=false
RUN npm --workspace @nutritrack/shared run build
RUN npx --workspace @nutritrack/backend prisma generate
RUN npm --workspace @nutritrack/backend run build

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
RUN apk add --no-cache openssl
COPY --from=build /repo/node_modules ./node_modules
COPY --from=build /repo/packages ./packages
COPY --from=build /repo/apps/backend/dist ./dist
COPY --from=build /repo/apps/backend/prisma ./prisma
COPY --from=build /repo/apps/backend/package.json ./package.json
EXPOSE 4000
CMD ["node", "dist/server.js"]
