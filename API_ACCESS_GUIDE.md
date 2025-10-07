# 🚀 SaLiM API Access Guide

## Current Status
- **Local API**: ✅ Working perfectly on `http://localhost:3000`
- **Deployed API**: ⚠️ Deployment issue at `https://t0kf382nk4z1-deploy.space.z.ai`

## How Users Can Access Your API RIGHT NOW

### 🏠 Option 1: Local Development Access
If you're running the app locally, users on the same network can access it:

```bash
# Find your local IP address
# On macOS: ipconfig getifaddr en0
# On Linux: hostname -I
# On Windows: ipconfig

# Users can then access:
http://YOUR_LOCAL_IP:3000/api/v1/chat/completions
```

### 🔗 Option 2: Use ngrok (Recommended for Testing)
Make your local API publicly accessible in 30 seconds:

```bash
# Install ngrok
npm install -g ngrok

# Expose your local port 3000
ngrok http 3000

# You'll get a public URL like:
# https://abc123.ngrok.io

# Users can then access:
https://abc123.ngrok.io/api/v1/chat/completions
```

### 🌐 Option 3: Fix Deployment Issue
The current deployment error needs to be resolved. Here's how:

#### Quick Fix Steps:
1. Check deployment logs on Z.ai platform
2. Ensure all environment variables are set
3. Verify the build process completes successfully
4. Redeploy the application

#### Required Environment Variables:
```bash
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="https://t0kf382nk4z1-deploy.space.z.ai"
```

## User API Integration Examples

### Basic API Call (Once URL is fixed)
```bash
curl -X POST "https://t0kf382nk4z1-deploy.space.z.ai/api/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk-user-api-key" \
  -d '{
    "model": "OLL",
    "messages": [
      {"role": "user", "content": "Hello, SaLiM!"}
    ]
  }'
```

### Python Example
```python
import requests

response = requests.post(
    "https://t0kf382nk4z1-deploy.space.z.ai/api/v1/chat/completions",
    headers={
        "Content-Type": "application/json",
        "Authorization": "Bearer sk-user-api-key"
    },
    json={
        "model": "OLL",
        "messages": [
            {"role": "user", "content": "Hello, SaLiM!"}
        ]
    }
)

print(response.json())
```

### JavaScript Example
```javascript
const response = await fetch('https://t0kf382nk4z1-deploy.space.z.ai/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer sk-user-api-key'
  },
  body: JSON.stringify({
    model: 'OLL',
    messages: [
      { role: 'user', content: 'Hello, SaLiM!' }
    ]
  })
});

const result = await response.json();
console.log(result.choices[0].message.content);
```

## What Users Need to Get Started

1. **API Key**: Users must register at your platform to get an API key
2. **Base URL**: `https://t0kf382nk4z1-deploy.space.z.ai/api/v1` (once deployment is fixed)
3. **Model**: Use `"OLL"` as the model name
4. **Authentication**: Include `Authorization: Bearer sk-their-api-key` header

## Available Endpoints

- `POST /v1/chat/completions` - Chat with SaLiM AI
- `GET /v1/models` - List available models
- `POST /v1/embeddings` - Generate text embeddings

## Testing the API

Users can test the API using:
1. Your built-in playground at `/playground`
2. curl commands
3. Postman or similar API tools
4. Code examples in any language

## Next Steps

1. **Fix Deployment**: Resolve the 500 error on the deployed platform
2. **Share URL**: Once fixed, share `https://t0kf382nk4z1-deploy.space.z.ai` with users
3. **Documentation**: Users can access comprehensive API docs at `/docs/api`
4. **Monitor Usage**: Track API usage in your admin dashboard

## Support

For users needing help:
- Direct them to your platform's documentation
- Provide the code examples above
- Ensure they have valid API keys
- Verify they're using the correct base URL