# RoomSync

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. Open http://localhost:3000. The dev command builds and serves the app. Restart it after changes.

By default the server downloads MongoDB 8.0.12 on first launch and stores the database in data/ using WiredTiger. For an existing database set MONGODB_URI in the server environment before starting. PORT defaults to 3000.

The first visit creates a demo household. Open the top-right profile menu and choose Create a new household for a clean start. Bookmark each room link. Add roommates before recording expenses, then copy the invite link. Other devices need a reachable server address. Each person chooses their name in the profile menu. Changes refresh every five seconds. Click an entry to edit or delete it.

Each expense is split equally across the members present when added. Balances are displayed to two decimals. The app does not process payments.

This is a learning project for trusted groups. Anyone with the link can read and change the entire room and select any identity. Add authentication, authorization, server-side input validation and rate limiting before public deployment.

## Code
- src.jsx contains the React dashboard, forms, balance calculation and API calls.
- style.css defines desktop and mobile layouts. Demo portraits come from randomuser.me.
- server.mjs serves the Vite build and implements room creation, reads and revision-checked updates using Express and Mongoose.
- Run npm test with the server running on port 3000 and Chromium at /usr/bin/chromium. The test creates a sample room and verifies sharing and persistence across two browser contexts.

## Interactive design

See [Pip and the dashboard](DESIGN.md) for layout, design tokens, motion settings and interaction tests.
