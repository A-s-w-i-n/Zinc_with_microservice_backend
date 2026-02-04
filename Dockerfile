# Dockerfile for microservices
FROM node:20-alpine

WORKDIR /app

# Copy and install dependencies at root
COPY package*.json ./
RUN npm install

# Copy shared utilities to /app/shared
COPY shared ./shared

# Copy service specific files
ARG SERVICE_PATH
WORKDIR /app/${SERVICE_PATH}
COPY ${SERVICE_PATH}/package*.json ./
RUN npm install

COPY ${SERVICE_PATH} ./

EXPOSE 3001
EXPOSE 3002

CMD ["npm", "start"]
