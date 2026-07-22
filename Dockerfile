# ---- Étape 1 : dépendances + build ----
FROM node:20-alpine AS builder

WORKDIR /app

# Copier les fichiers de dépendances d'abord (meilleur cache Docker)
COPY package*.json ./
COPY src/prisma ./src/prisma

RUN npm ci

# Copier le reste du code
COPY . .

# Générer le client Prisma
RUN npx prisma generate --schema=src/prisma/schema.prisma

# Compilation TypeScript -> dist/
RUN npm run build

# ---- Étape 2 : image de production ----
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# On a besoin des devDependencies de Prisma (npx prisma) au runtime pour "migrate deploy"
# Si tu préfères une image plus légère, tu peux faire un "npm prune --production" ici
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/src/prisma ./src/prisma
COPY --from=builder /app/dist ./dist

EXPOSE 3000

# Point d'entrée : dist/main.js (compilé depuis src/main.ts)
CMD ["node", "dist/main.js"]