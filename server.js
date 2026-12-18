const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;
const server = http.createServer((req, res) => {
  let pathname = decodeURIComponent((req.url || "/").split("?")[0]);
  if (pathname === "/") pathname = "/index.html";
  const file = path.join(ROOT, pathname);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    const ext = path.extname(file);
    const types = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json"};
    res.writeHead(200, {"Content-Type": types[ext] || "application/octet-stream"});
    res.end(data);
  });
});
const wss = new WebSocket.Server({server});
const players = new Map();
const clean = n => Number.isFinite(n) ? Math.max(-10000, Math.min(10000, n)) : 0;

wss.on("connection", ws => {
  const id = Math.random().toString(36).slice(2, 10);
  const color = ["#f4b942","#32a8ff","#ed5b5b","#55d68b","#bd83ff"][Math.floor(Math.random()*5)];
  players.set(id, {id, x:Math.random()*12-6, z:Math.random()*12-6, yaw:0, color, name:"Sürücü-"+id.slice(0,4)});
  ws.id = id;
  ws.send(JSON.stringify({type:"welcome", id, players:[...players.values()]}));
  const broadcast = obj => {
    const data = JSON.stringify(obj);
    for (const client of wss.clients) if (client.readyState === WebSocket.OPEN) client.send(data);
  };
  broadcast({type:"join", player:players.get(id)});
  ws.on("message", raw => {
    let msg; try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type !== "move") return;
    const p = players.get(id); if (!p) return;
    p.x = clean(msg.x); p.z = clean(msg.z); p.yaw = clean(msg.yaw);
    broadcast({type:"move", player:p});
  });
  ws.on("close", () => { players.delete(id); broadcast({type:"leave", id}); });
});
server.listen(PORT, "0.0.0.0", () => console.log(`Metro Drive Online çalışıyor: http://localhost:${PORT}`));