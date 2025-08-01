/*
 * Simple HTTP server for the Diagraam application.
 *
 * This server exposes two main resources:
 *   1. A REST‑style JSON API at `/api/events` that returns the full list
 *      of conference events loaded from `data/events.json`.
 *   2. Static assets under the `public` directory (HTML, CSS, JS, images).
 *
 * The implementation avoids third‑party dependencies to guarantee that
 * it can run in constrained environments where package installation is
 * restricted. Everything is built upon Node’s core modules.
 */

const http = require('http');
const fs   = require('fs');
const path = require('path');
const url  = require('url');

// Resolve the path to the events data file. By placing the JSON file in
// `data/events.json` we decouple the server code from the raw data and
// allow non‑technical users to update the programme without editing
// JavaScript. The file is synchronously read once at startup; if you
// anticipate frequent updates at runtime, consider reading the file
// inside the request handler instead.
const DATA_PATH = path.join(__dirname, 'data', 'events.json');
let eventsCache;

// Load and cache the events dataset. If the file fails to parse the
// process will throw, making the error explicit during development.
function loadEvents() {
  const raw = fs.readFileSync(DATA_PATH, 'utf-8');
  eventsCache = JSON.parse(raw);
}

loadEvents();

// Map of file extensions to MIME types for static serving. This list
// covers common web formats used in this project; extend it if you add
// new asset types (e.g. fonts, svgs, etc.).
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg':'image/jpeg'
};

/**
 * Serve a static file from the `public` folder. If the requested file
 * doesn’t exist, the promise rejects and the caller should respond
 * accordingly.
 *
 * @param {string} pathname – The URL pathname from the request
 * @returns {Promise<{status:number, headers:Object, body:Buffer}>}
 */
function serveStatic(pathname) {
  return new Promise((resolve, reject) => {
    // Normalize the pathname to prevent directory traversal attacks
    const safePath = path.normalize(pathname).replace(/^\.+/, '');
    const filePath = path.join(__dirname, 'public', safePath);
    fs.readFile(filePath, (err, data) => {
      if (err) {
        reject(err);
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      resolve({
        status: 200,
        headers: { 'Content-Type': mime },
        body: data
      });
    });
  });
}

// Create the HTTP server. All routing happens in this callback.
const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname  = parsedUrl.pathname;

  try {
    // Handle the API endpoint
    if (pathname === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        // Simple CORS header to allow the frontend to fetch the API from
        // the same origin or, if needed, from a different host/port.
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify(eventsCache));
      return;
    }

    // Redirect root requests to index.html
    if (pathname === '/' || pathname === '') {
      const index = await serveStatic('index.html');
      res.writeHead(index.status, index.headers);
      res.end(index.body);
      return;
    }

    // Serve other static files (css, js, images)
    try {
      const staticResponse = await serveStatic(pathname);
      res.writeHead(staticResponse.status, staticResponse.headers);
      res.end(staticResponse.body);
      return;
    } catch (e) {
      // If static file not found, fall through to 404
    }

    // If we reach here, no route matched – respond with 404
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
  } catch (err) {
    // Generic error handler for unanticipated failures
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal Server Error');
  }
});

// Start the server on the port provided by the environment or default to 3000.
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Diagraam server running at http://localhost:${PORT}/`);
});