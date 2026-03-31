FROM node:18-alpine

WORKDIR /app

# FIX: Install OpenSSL untuk Prisma (mengatasi error "libssl/openssl version")
RUN apk add --no-cache openssl

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm install

# Generate Prisma Client
RUN npx prisma generate

# Copy source code
COPY . .

EXPOSE 5000

# Run in development mode
CMD ["npm", "run", "dev"]