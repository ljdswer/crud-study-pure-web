FROM node:20-alpine

WORKDIR /usr/src/app

COPY package*.json ./
COPY .env ./

RUN npm ci --only=production

COPY src ./src

EXPOSE 3000

CMD ["npm", "start"]

