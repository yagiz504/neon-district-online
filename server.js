const http = require("http");
const { WebSocketServer, WebSocket } = require("ws");
const { randomUUID } = require("crypto");

const PORT = process.env.PORT || 8080;
const server = http.createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
  res.end("NEON DISTRICT ONLINE multiplayer server is running.");
});
const wss = new WebSocketServer({ server, maxPayload: 2048 });
const players = new Map();
const colors = [0x176bb2, 0xd82f70, 0x14a9c7, 0xe3a52c, 0x8c65df, 0x2d9c71, 0xb9c7d4];

function send(client, data) {
  if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(data));
}
function broadcast(data, except = null) {
  const message = JSON.stringify(data);
  for (const client of wss.clients) {
    if (client !== except && client.readyState === WebSocket.OPEN) client.send(message);
  }
}
wss.on("connection", (socket) => {
  const player = {
    id: randomUUID(), x: 0, z: 0, yaw: 0,
    color: colors[Math.floor(Math.random() * colors.length)]
  };
  players.set(player.id, player);
  send(socket, { type: "welcome", id: player.id, players: [...players.values()] });
  broadcast({ type: "join", player }, socket);

  socket.on("message", (raw) => {
    let message;
    try { message = JSON.parse(raw.toString()); } catch { return; }
    if (!message || message.type !== "move") return;
    const x = Number(message.x), z = Number(message.z), yaw = Number(message.yaw);
    if (![x, z, yaw].every(Number.isFinite)) return;
    player.x = Math.max(-10000, Math.min(10000, x));
    player.z = Math.max(-10000, Math.min(10000, z));
    player.yaw = Math.max(-100000, Math.min(100000, yaw));
    broadcast({ type: "move", player });
  });

  socket.on("close", () => {
    players.delete(player.id);
    broadcast({ type: "leave", id: player.id });
  });
  socket.on("error", () => socket.terminate());
});
server.listen(PORT, "0.0.0.0", () => {
  console.log(`NEON DISTRICT ONLINE server listening on ${PORT}`);
});
