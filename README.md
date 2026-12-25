# ApexBot

ApexBot is a dark-mode AI chat app starter.

## Files
- `public/index.html` — the page structure.
- `public/styles.css` — the design and layout.
- `public/app.js` — chat screen behaviour, saved chats, attachments and voice typing.
- `server.js` — the backend server. It serves the website and receives chat requests.
- `package.json` — tells the hosting service which package is needed and how to start the server.

## Important
Uploading these files to GitHub stores the code; it does not start the server.
A hosting service must run `npm start` for the website and `/api/chat` backend to work.

The chat interface works as a local preview and saves chat history in the browser. Real AI answers need an AI provider connection. Keep any API key in the hosting service's private environment settings. Never put a secret key in the website files or commit it to GitHub. Ask a parent or teacher to help with any account, key, or billing setup.

## Run locally (with adult help)
1. Install Node.js on a computer.
2. Open a terminal in this project folder.
3. Run `npm install`.
4. Run `npm start`.
5. Open `http://localhost:3000`.
