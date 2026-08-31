import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { initializeSocketServer } from './src/server/socket/index';

const dev = process.env.NODE_ENV !== 'production';
const listenHost = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname: listenHost, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  // Attach Socket.IO
  initializeSocketServer(httpServer);

  httpServer.listen(port, listenHost, () => {
    console.log(`> Ready on http://${listenHost}:${port} (Next.js App Router + Socket.IO)`);
  });
});
