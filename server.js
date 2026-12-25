// ApexBot's small private server. Your API key stays here, never in public browser code.
const express = require('express');
const path = require('path');
require('dotenv').config();
const app = express();
app.use(express.json({ limit: '18mb' }));
app.use(express.static(path.join(__dirname, 'public')));
const PORT = Number(process.env.PORT || 8787);
app.get('/api/health', (_req, res) => res.json({ ok: true, name: 'ApexBot' }));
app.post('/api/chat', async (req, res) => {
  const key = process.env.AI_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI is not connected yet. Add your private AI_API_KEY to the .env file on your computer.' });
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: 'Please send a message.' });
  const safe = messages.filter(m => m && ['user','assistant'].includes(m.role) && typeof m.content === 'string').slice(-30);
  const mode = String(req.body.mode || 'Auto').slice(0, 40);
  const attachmentNotes = (req.body.attachments || []).slice(0, 5).map(f => {
    if (typeof f.data === 'string' && f.data.startsWith('data:text/')) {
      try { return `\n\nFile ${String(f.name).slice(0,100)}:\n${Buffer.from(f.data.split(',')[1] || '', 'base64').toString('utf8').slice(0,20000)}`; } catch (_) {}
    }
    return `\n[Attached file: ${String(f.name || 'file').slice(0,100)}. This simple version can read text files; image understanding depends on your selected model.]`;
  }).join('');
  if (attachmentNotes && safe.length) safe[safe.length - 1].content += attachmentNotes;
  const base = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const abort = new AbortController();
  req.on('close', () => { if (!res.writableEnded) abort.abort(); });
  try {
    const upstream = await fetch(`${base}/chat/completions`, {
      method: 'POST', signal: abort.signal,
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, stream: true, messages: [
        { role: 'system', content: `You are ApexBot, a helpful and careful AI assistant. Current mode: ${mode}. Be clear and useful. Never claim to have performed actions you did not perform.` }, ...safe
      ] })
    });
    if (!upstream.ok) return res.status(upstream.status).json({ error: `AI provider error: ${(await upstream.text()).slice(0,500)}` });
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    const reader = upstream.body.getReader(); const decoder = new TextDecoder(); let buffer = '';
    while (true) {
      const { done, value } = await reader.read(); if (done) break;
      buffer += decoder.decode(value, { stream: true }); const lines = buffer.split('\n'); buffer = lines.pop() || '';
      for (const line of lines) if (line.startsWith('data:')) {
        const data = line.slice(5).trim(); if (!data || data === '[DONE]') continue;
        try { const part = JSON.parse(data).choices?.[0]?.delta?.content; if (typeof part === 'string') res.write(part); } catch (_) {}
      }
    }
    res.end();
  } catch (err) { if (!res.headersSent) res.status(502).json({ error: 'Could not connect to the AI provider. Check your internet and server settings.' }); else res.end(); }
});
// Real image generation is optional and requires an image-capable provider/model.
app.post('/api/images', async (req, res) => {
  const key = process.env.AI_API_KEY;
  if (!key) return res.status(503).json({ error: 'Image API is not configured.' });
  const base = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const prompt = String(req.body?.prompt || '').trim().slice(0, 3000);
  if (!prompt) return res.status(400).json({ error: 'Describe the image first.' });
  try {
    const upstream = await fetch(`${base}/images/generations`, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: process.env.AI_IMAGE_MODEL || 'gpt-image-1', prompt, size: '1024x1024', n: 1 }) });
    const data = await upstream.json();
    if (!upstream.ok) return res.status(upstream.status).json({ error: data.error?.message || 'Image provider request failed.' });
    const item = data.data?.[0];
    if (item?.url) return res.json({ url: item.url });
    if (item?.b64_json) return res.json({ dataUrl: `data:image/png;base64,${item.b64_json}` });
    return res.status(502).json({ error: 'The image provider returned no image.' });
  } catch (_) { return res.status(502).json({ error: 'Could not contact the image provider.' }); }
});
app.listen(PORT, () => console.log(`ApexBot is running at http://localhost:${PORT}`));
