#!/bin/bash

# Build script for Catatan Keuangan
echo "Building Catatan Keuangan application..."

# Create dist directory
mkdir -p dist

# Copy all necessary files to dist
cp index.html server.js README.md package.json ./dist/

# Copy css and js directories
cp -r css js ./dist/

echo "Build completed! Files are in the 'dist' directory."

# Option to serve the built application
read -p "Do you want to serve the application now? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    cd dist
    npm install
    npm start
fi