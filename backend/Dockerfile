FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json prisma/ ./
RUN npm ci && npx prisma generate
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/prisma ./prisma
EXPOSE 5000 5001
CMD ["node", "dist/apps/admin/main"]
