# frontend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# EXPOSE 3000 standar untuk React/Vite
EXPOSE 3000

# --host wajib ada agar bisa diakses dari luar container
CMD ["npm", "run", "dev"]