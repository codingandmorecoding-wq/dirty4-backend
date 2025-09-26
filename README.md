# Rule34 Proxy Backend

Backend API for Rule34 Mobile Downloader using Netlify Functions.

## Functions

- `proxy.js` - Main proxy for HTML content with CORS handling
- `video-proxy.js` - Video streaming proxy with range request support

## Deployment to Netlify

1. **Create Netlify Account**: Sign up at netlify.com
2. **Connect Repository**: Link this repository to Netlify
3. **Deploy**: Netlify will automatically detect the configuration
4. **Get URL**: Note your Netlify app URL (e.g., `https://your-app.netlify.app`)

## Local Development

```bash
npm install
npm run dev
```

## API Endpoints

Once deployed, your functions will be available at:

- `https://your-app.netlify.app/.netlify/functions/proxy?url=TARGET_URL`
- `https://your-app.netlify.app/.netlify/functions/video-proxy?url=VIDEO_URL`

## Features

- **CORS Handling**: Proper cross-origin headers
- **Compression**: Automatic gzip/deflate decompression
- **Video Streaming**: Range request support for video seeking
- **Error Handling**: Comprehensive error responses
- **Logging**: Request logging for debugging

## Configuration

The `netlify.toml` file configures:
- Function directory
- CORS headers
- Development settings

## Security

- No sensitive data stored
- Request logging for monitoring
- Timeout protection (30s for proxy, 60s for video)
- Proper error handling

## Usage Limits

Netlify Free Tier:
- 125,000 function invocations per month
- 100 hours of function runtime per month

## Environment Variables

No environment variables required for basic operation.

## Monitoring

Check function logs in Netlify dashboard:
- Site Overview > Functions tab
- View logs for debugging and monitoring