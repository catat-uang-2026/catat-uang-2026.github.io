#!/bin/bash

# Install dependencies
npm install

# Check if installation was successful
if [ $? -eq 0 ]; then
    echo "Installation completed successfully!"
    echo ""
    echo "To start the application, run:"
    echo "  npm start"
    echo ""
    echo "Or for development mode:"
    echo "  npm run dev"
    echo ""
    echo "Then open your browser and navigate to http://localhost:3000"
else
    echo "Installation failed. Please check your Node.js and npm installation."
fi