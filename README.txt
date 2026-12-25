APEXBOT — EASY STARTER PROJECT

FILES
- public/index.html : the complete website (design, chat screen, onboarding, chat history, uploads, camera, microphone, image mode and fallback art).
- server.js         : private server that connects chat and image requests to your AI provider.
- package.json      : the two small server packages needed.
- .env.example      : example settings. Make a copy called .env for your private key.
- .gitignore        : stops node_modules and .env from being uploaded.

RUN IT
1. Install Node.js on your computer (ask a parent/teacher to help if needed).
2. Open this ApexBot-Easy folder in VS Code.
3. Open Terminal in this folder.
4. Run: npm install
5. Copy .env.example and rename the copy to .env.
6. Put your AI provider API key in AI_API_KEY inside .env. Never share or upload this key.
7. Run: npm start
8. Open http://localhost:8787

IMPORTANT
- A real AI response needs an API account/key. API usage may cost money; ask a parent/guardian before creating an account or adding payment details.
- Image Generator tries the image API. If it is not configured or the provider rejects the request, ApexBot makes a decorative SVG art fallback. The fallback is generated artwork, not an AI-generated picture.
- Image understanding, PDF/Word extraction, advanced Mermaid diagrams, code execution sandbox, response branching, and cloud-synced multi-device accounts are not included in this simple starter.
- Camera and microphone require browser permission and usually HTTPS or localhost.
- GitHub Pages cannot run server.js. To use the real AI features online, the frontend and private server must be hosted; keep .env only on the server host.
