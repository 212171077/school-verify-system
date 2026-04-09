# Stage 1: Compile and Build Angular codebase

# Use Node.js v18 LTS
FROM node:20 AS build

# Set the working directory
WORKDIR /usr/src/app

# Add the source code to the app
COPY ./ .

# Install dependencies
RUN npm install --force

# Generate the build of the application
RUN npm run build

# Stage 2: Serve app with Nginx server

# Use an LTS version of Nginx
FROM nginx:alpine

# Copy the custom Nginx configuration file into the container
COPY config/default.conf /etc/nginx/conf.d/default.conf

# Copy SSL certificates
COPY config/fullchain.pem /etc/letsencrypt/live/schoolverify.dedicated.co.za/
COPY config/chain.pem /etc/letsencrypt/live/schoolverify.dedicated.co.za/
COPY config/cert.pem /etc/letsencrypt/live/schoolverify.dedicated.co.za/
COPY config/privkey.pem /etc/letsencrypt/live/schoolverify.dedicated.co.za/


# Copy the build output to replace the default Nginx contents
COPY --from=build /usr/src/app/dist/school-verify-webapp /usr/share/nginx/html

# Expose port 
EXPOSE 8085
