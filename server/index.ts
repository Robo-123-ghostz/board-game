import { loadEnvConfig } from '@next/env';
import { createServer } from 'http';

// Load environment variables (.env) for Standalone Socket.IO Server
loadEnvConfig(process.cwd());

import { initializeSocketServer } from '../src/server/socket/index';

const port = parseInt(process.env.PORT || process.env.SOCKET_PORT || '3001', 10);

const httpServer = createServer((req, res) => {
  res.writeHead(200, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify({ status: 'ok', service: 'Socket.IO Engine', port }));
});

// Initialize Socket.IO Game Engine
initializeSocketServer(httpServer);

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`[Socket.IO Engine] Socket.IO server running on port ${port} (0.0.0.0)`);
});
