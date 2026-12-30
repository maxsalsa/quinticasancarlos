/**
 * Vercel Serverless / Edge & Cloudflare Web-Standard Entrypoint for quinTICA San Carlos.
 * Supports both Web Fetch (`export default { fetch }` / `GET`/`POST` Request handlers)
 * and Node.js `(req, res)` Serverless invocation seamlessly with zero dependencies.
 */

import { handleEdgeRequest } from '../src/edge-gateway.mjs';

export const config = {
  runtime: 'edge'
};

export async function GET(request) {
  return handleEdgeRequest(request);
}

export async function POST(request) {
  return handleEdgeRequest(request);
}

export async function HEAD(request) {
  const res = await handleEdgeRequest(request);
  return new Response(null, { status: res.status, headers: res.headers });
}

export default async function handler(reqOrRequest, nodeRes) {
  // Standard Web Fetch Request (Vercel Edge / Cloudflare Workers)
  if (reqOrRequest instanceof Request) {
    return handleEdgeRequest(reqOrRequest);
  }

  // Node.js IncomingMessage / ServerResponse fallback (Vercel Node Serverless)
  const proto = reqOrRequest.headers['x-forwarded-proto'] || 'https';
  const host = reqOrRequest.headers['x-forwarded-host'] || reqOrRequest.headers.host || 'www.quinticasancarlos.com';
  const url = `${proto}://${host}${reqOrRequest.url || '/'}`;

  const chunks = [];
  if (reqOrRequest.method !== 'GET' && reqOrRequest.method !== 'HEAD') {
    for await (const chunk of reqOrRequest) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
  }

  const webReq = new Request(url, {
    method: reqOrRequest.method || 'GET',
    headers: reqOrRequest.headers,
    body: chunks.length > 0 ? Buffer.concat(chunks) : undefined
  });

  const webRes = await handleEdgeRequest(webReq);
  nodeRes.statusCode = webRes.status;
  for (const [key, value] of webRes.headers.entries()) {
    nodeRes.setHeader(key, value);
  }
  const buf = Buffer.from(await webRes.arrayBuffer());
  nodeRes.end(buf);
}
