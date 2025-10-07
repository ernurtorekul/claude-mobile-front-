#!/bin/bash

# AI Coding Assistant - Quick Start Script
echo "🚀 AI Coding Assistant - Quick Start"
echo "=================================="

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "📋 Creating .env.local from example..."
    cp .env.local.example .env.local
    echo "✅ Environment file created!"
else
    echo "✅ Environment file already exists!"
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    yarn install
    echo "✅ Dependencies installed!"
else
    echo "✅ Dependencies already installed!"
fi

echo ""
echo "🎯 Starting the app with smart port detection..."
echo "📡 Will try port 3000 first, then fallback to other ports if busy"
echo "📱 Mobile users: Use the URL shown below on your mobile device"
echo "🔐 Sign in with any GitHub account - no setup required!"
echo ""
yarn dev