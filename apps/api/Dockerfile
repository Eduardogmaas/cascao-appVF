FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src
EXPOSE 3000
USER node
CMD ["sh", "-c", "node src/db/migrate.js && node src/server.js"]
