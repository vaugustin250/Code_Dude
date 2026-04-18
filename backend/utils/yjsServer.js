const http = require('http');
const WebSocket = require('ws');
const { setupWSConnection } = require('y-websocket/bin/utils');

const startYjsServer = () => {
  const port = Number(process.env.YJS_PORT || 1234);
  const server = http.createServer();
  const wss = new WebSocket.Server({ server });

  wss.on('connection', (conn, req) => {
    setupWSConnection(conn, req, { gc: true });
  });

  server.listen(port, () => {
    console.log(`🔗 Yjs collaboration server running on ws://localhost:${port}`);
  });

  return { server, wss, port };
};

module.exports = { startYjsServer };
