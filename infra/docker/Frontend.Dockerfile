FROM node:24-alpine
WORKDIR /app

COPY src/MyApp.Angular/package.json src/MyApp.Angular/package-lock.json ./
RUN npm ci

COPY src/MyApp.Angular/ ./
EXPOSE 4200
CMD ["npx", "ng", "serve", "--host", "0.0.0.0", "--port", "4200"]
