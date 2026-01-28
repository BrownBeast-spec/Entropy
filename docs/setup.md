# Setup Instructions - Fixed CORS Issues

## Problem Summary

The errors you saw were due to:
1. **Missing/Invalid API keys** (401 errors)
2. **CORS restrictions** - browsers block direct API calls to OpenAI/Perplexity from frontend

## Solution: Backend Proxy Server

I've created a backend server that proxies all API calls, solving both issues.

## Setup Steps

### 1. Install Backend Dependencies

```bash
cd /home/beast/Documents/Hackathons/Entropy/backend
npm install
```

### 2. Add Your API Keys

Edit `/home/beast/Documents/Hackathons/Entropy/backend/.env`:

```bash
nano /home/beast/Documents/Hackathons/Entropy/backend/.env
```

Add your real API keys:
```env
PORT=3001
PERPLEXITY_API_KEY=pplx-xxxxxxxxxxxxxxxxxxxxx
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
```

**Get API Keys:**
- Perplexity: https://www.perplexity.ai/settings/api
- OpenAI: https://platform.openai.com/api-keys

### 3. Start Backend Server

```bash
cd /home/beast/Documents/Hackathons/Entropy/backend
npm start
```

You should see:
```
🚀 Backend server running on http://localhost:3001
```

### 4. Start Frontend (in a new terminal)

```bash
cd /home/beast/Documents/Hackathons/Entropy/frontend
npm start
```

## Architecture

```
Browser (Frontend)
      ↓
   localhost:3000
      ↓
Backend Proxy (localhost:3001)
      ↓
   ┌──────────────────┐
   ↓                  ↓
OpenAI API    Perplexity API
```

## What Changed

### Frontend Service
- Now calls `http://localhost:3001/api/*` instead of external APIs directly
- No more CORS errors
- No API keys in frontend code

### Backend Endpoints
- `/api/decompose` - Query decomposition
- `/api/search` - Multi-query search
- `/api/synthesize` - Summary generation

## Testing

1. Make sure backend is running (terminal 1)
2. Make sure frontend is running (terminal 2)
3. Go to http://localhost:3000
4. Enter a query and click Send

You should see in backend terminal:
```
POST /api/decompose 200
POST /api/search 200
POST /api/synthesize 200
```

## Troubleshooting

### "Cannot connect to backend"
- Ensure backend server is running on port 3001
- Check `backend/.env` has correct API keys

### "401 Unauthorized"
- Your API keys are invalid or expired
- Get new keys from OpenAI/Perplexity

### "Port 3001 already in use"
```bash
# Kill the process using port 3001
lsof -ti:3001 | xargs kill -9

# Or change the port in backend/.env
PORT=3002
```

Then update frontend/.env:
```env
REACT_APP_BACKEND_URL=http://localhost:3002
```

## Font Warnings (Ignore)

The font warnings are harmless - they're from Firefox's fingerprinting protection. They don't affect functionality.

## Next Steps

Once both servers are running and you've added valid API keys, the search system will work perfectly!

**Test query:**
```
Compare the features of React, Vue, and Angular
```

This will:
1. Decompose into 5 sub-queries
2. Search the web (25 results total)
3. Synthesize a comprehensive summary with tables
4. Display in beautiful UI with tabs

Enjoy! 🚀
