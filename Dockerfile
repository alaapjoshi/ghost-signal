FROM node:22-slim
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY test ./test
CMD ["npm", "test"]
