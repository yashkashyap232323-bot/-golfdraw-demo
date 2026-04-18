#!/bin/bash
# ============================================
# GolfDraw — One-Click Deploy Script
# Run this: bash deploy.sh
# ============================================

echo ""
echo "🏌️  GolfDraw Deployment Script"
echo "================================"
echo ""

# Check node
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Install from https://nodejs.org"
  exit 1
fi

echo "✅ Node.js found: $(node -v)"

# Install deps
echo ""
echo "📦 Installing dependencies..."
npm install

# Build
echo ""
echo "🔨 Building project..."
npm run build

if [ $? -ne 0 ]; then
  echo "❌ Build failed. Check errors above."
  exit 1
fi

echo ""
echo "✅ Build successful!"
echo ""

# Check vercel
if ! command -v vercel &> /dev/null; then
  echo "📥 Installing Vercel CLI..."
  npm install -g vercel
fi

echo ""
echo "🚀 Starting Vercel deployment..."
echo "   → Login with your NEW Vercel account when prompted"
echo "   → Project name: golfdraw"
echo "   → Framework: Next.js (auto-detected)"
echo ""

vercel --prod

echo ""
echo "============================================"
echo "✅ DEPLOYMENT COMPLETE!"
echo ""
echo "📌 Next steps:"
echo "   1. Copy your live URL from above"
echo "   2. Go to Vercel Dashboard → Settings → Environment Variables"
echo "   3. Add all variables from .env.vercel file"
echo "   4. Run: vercel --prod (redeploy with env vars)"
echo ""
echo "🔑 Demo Login:"
echo "   Admin: admin@golfdraw.com / Admin@123"
echo "   User:  james@golfdraw.com / Admin@123"
echo "============================================"
