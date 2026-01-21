FROM node:20-alpine AS builder

WORKDIR /app

RUN apk add --no-cache \
    build-base \
    g++ \
    make \
    python3 \
    pkgconfig \
    pixman-dev \
    cairo-dev \
    pango-dev \
    libjpeg-turbo-dev \
    giflib-dev

COPY package*.json ./
COPY prisma ./prisma/

RUN npm install
RUN npx prisma generate

COPY . .

RUN npm run build

FROM node:20-alpine

# Runtime dependencies
RUN apk add --no-cache \
    openssl \
    libc6-compat \
    cairo \
    pango \
    giflib \
    pixman \
    libjpeg-turbo

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000

CMD ["sh", "-c", "npx prisma db push && npm run start"]
