FROM node:20
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 7002
CMD ["sh", "-c", "node utils/migrate.js && node index.js"]
