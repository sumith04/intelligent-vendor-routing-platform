# Stage 1: Build dependencies
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm ci --only=production

# Stage 2: Final runner image
FROM node:20-alpine

ENV NODE_ENV=production
WORKDIR /usr/src/app

# Copy production dependencies from builder
COPY --from=builder /usr/src/app/node_modules ./node_modules

# Copy application source code
COPY package*.json ./
COPY src/ ./src/

# Use non-root node user for security
USER node

EXPOSE 5000

CMD ["node", "src/server.js"]
