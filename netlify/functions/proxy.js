const https = require('https');
const zlib = require('zlib');
const url = require('url');

exports.handler = async (event, context) => {
    // Set CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json'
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
            headers,
            body: JSON.stringify({ error: 'Missing url parameter' })
        };
    }

    console.log(`Proxying request to: ${targetUrl}`);

    return new Promise((resolve) => {
        const options = {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Accept-Encoding': 'gzip, deflate',
                'Connection': 'keep-alive',
                'Referer': 'https://rule34.xxx/'
            }
        };

        const proxyReq = https.get(targetUrl, options, (proxyRes) => {
            const chunks = [];
            proxyRes.on('data', (chunk) => chunks.push(chunk));

            proxyRes.on('end', () => {
                let buffer = Buffer.concat(chunks);
                const encoding = proxyRes.headers['content-encoding'];

                console.log(`Response encoding: ${encoding}`);

                const processData = (data) => {
                    console.log(`Processed data length: ${data.length}`);
                    resolve({
                        statusCode: 200,
                        headers,
                        body: JSON.stringify({
                            contents: data,
                            status: { http_code: proxyRes.statusCode }
                        })
                    });
                };

                if (encoding === 'gzip') {
                    zlib.gunzip(buffer, (err, decompressed) => {
                        if (err) {
                            console.error('Gzip decompression error:', err);
                            resolve({
                                statusCode: 500,
                                headers,
                                body: JSON.stringify({
                                    error: 'Decompression failed',
                                    status: { http_code: 500 }
                                })
                            });
                            return;
                        }
                        processData(decompressed.toString('utf8'));
                    });
                } else if (encoding === 'deflate') {
                    zlib.inflate(buffer, (err, decompressed) => {
                        if (err) {
                            console.error('Deflate decompression error:', err);
                            resolve({
                                statusCode: 500,
                                headers,
                                body: JSON.stringify({
                                    error: 'Decompression failed',
                                    status: { http_code: 500 }
                                })
                            });
                            return;
                        }
                        processData(decompressed.toString('utf8'));
                    });
                } else {
                    // No compression
                    processData(buffer.toString('utf8'));
                }
            });
        });

        proxyReq.on('error', (error) => {
            console.error('Proxy request error:', error);
            resolve({
                statusCode: 500,
                headers,
                body: JSON.stringify({
                    error: error.message,
                    status: { http_code: 500 }
                })
            });
        });

        proxyReq.setTimeout(30000, () => {
            proxyReq.destroy();
            console.error('Request timeout');
            resolve({
                statusCode: 408,
                headers,
                body: JSON.stringify({
                    error: 'Request timeout',
                    status: { http_code: 408 }
                })
            });
        });
    });
};