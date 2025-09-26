const https = require('https');

exports.handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Range, Content-Type'
    };

    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: ''
        };
    }

    const targetUrl = event.queryStringParameters?.url;
    if (!targetUrl) {
        return {
            statusCode: 400,
            headers: { ...headers, 'Content-Type': 'text/plain' },
            body: 'Missing url parameter'
        };
    }

    console.log(`Video proxy request to: ${targetUrl}`);

    return new Promise((resolve) => {
        const options = {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': '*/*',
                'Accept-Language': 'en-US,en;q=0.5',
                'Connection': 'keep-alive',
                'Referer': 'https://rule34.xxx/'
            }
        };

        // Forward range header if present
        if (event.headers.range || event.headers.Range) {
            const rangeHeader = event.headers.range || event.headers.Range;
            options.headers['Range'] = rangeHeader;
            console.log(`Forwarding Range header: ${rangeHeader}`);
        }

        const proxyReq = https.get(targetUrl, options, (proxyRes) => {
            console.log(`Video response status: ${proxyRes.statusCode}`);

            // Collect response data
            const chunks = [];
            proxyRes.on('data', chunk => chunks.push(chunk));

            proxyRes.on('end', () => {
                const buffer = Buffer.concat(chunks);
                console.log(`Video data length: ${buffer.length}`);

                const responseHeaders = {
                    ...headers,
                    'Content-Type': proxyRes.headers['content-type'] || 'video/mp4'
                };

                // Forward important video headers
                if (proxyRes.headers['content-length']) {
                    responseHeaders['Content-Length'] = proxyRes.headers['content-length'];
                }
                if (proxyRes.headers['accept-ranges']) {
                    responseHeaders['Accept-Ranges'] = proxyRes.headers['accept-ranges'];
                }
                if (proxyRes.headers['content-range']) {
                    responseHeaders['Content-Range'] = proxyRes.headers['content-range'];
                }

                resolve({
                    statusCode: proxyRes.statusCode,
                    headers: responseHeaders,
                    body: buffer.toString('base64'),
                    isBase64Encoded: true
                });
            });
        });

        proxyReq.on('error', (error) => {
            console.error('Video proxy error:', error);
            resolve({
                statusCode: 500,
                headers: { ...headers, 'Content-Type': 'text/plain' },
                body: 'Video proxy error: ' + error.message
            });
        });

        proxyReq.setTimeout(60000, () => {
            proxyReq.destroy();
            console.error('Video request timeout');
            resolve({
                statusCode: 408,
                headers: { ...headers, 'Content-Type': 'text/plain' },
                body: 'Video request timeout'
            });
        });
    });
};