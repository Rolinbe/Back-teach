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

# Build si tu as du TypeScript (décommente si nécessaire)
# RUN npm run build

# ---- Étape 2 : image de production ----
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copier uniquement ce qui est nécessaire à l'exécution
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/src/prisma ./src/prisma
COPY --from=builder /app .

# Si tu as un build TS -> COPY --from=builder /app/dist ./dist

EXPOSE 3000

# Adapte la commande de démarrage à ton projet
# Si TypeScript compilé : CMD ["node", "dist/index.js"]
CMD ["node", "src/main.js"]