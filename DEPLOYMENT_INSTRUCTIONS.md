# 🚀 SaLiM AI Platform - Deployment Instructions

## Quick Start

### Local Development
```bash
npm install
npm run dev
```

### Environment Variables
```bash
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

## Deployment Options

### 1. Vercel (Recommended)
1. Connect your GitHub repository
2. Add environment variables
3. Deploy automatically

### 2. Railway
1. Import from GitHub
2. Set environment variables
3. Deploy

### 3. Docker
```bash
docker build -t salim-ai-platform .
docker run -p 3000:3000 salim-ai-platform
```

## API Access

Once deployed, your API will be available at:
```
https://your-domain.com/api/v1
```

## Features

- ✅ HeRoM Chatbot with SaLiM branding
- ✅ OpenAI-compatible API
- ✅ User authentication
- ✅ API key management
- ✅ Usage tracking
- ✅ Admin dashboard
- ✅ Real-time analytics

## Support

For issues and questions, check the documentation at `/docs/api`