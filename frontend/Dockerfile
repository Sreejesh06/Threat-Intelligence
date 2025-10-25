FROM node:18-alpine

# Create app directory
WORKDIR /app

# Install app dependencies
# Copy package.json and any lockfile if present to leverage Docker cache
COPY package.json package-lock.json* ./
RUN npm install --silent

# Copy app source
COPY . .

# Vite default dev port
EXPOSE 5173

# Start dev server and bind to 0.0.0.0 so container is accessible from host
CMD ["npm", "run", "dev", "--", "--host"]
