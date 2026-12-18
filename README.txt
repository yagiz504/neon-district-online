NEON DISTRICT ONLINE - multiplayer server

Render deployment:
- Create a Web Service and connect the neon-district-online GitHub repository.
- Runtime: Node
- Build command: npm install
- Start command: npm start
- Select a free option only if the dashboard explicitly shows $0; free availability and sleep limits can change.

After Render deploys, copy its HTTPS service URL and change it to wss://...
In game.js, replace wss://YOUR-RENDER-SERVICE.onrender.com with that exact WSS address.
Commit the updated game.js to GitHub. GitHub Pages hosts the browser game; Render hosts the WebSocket server.
