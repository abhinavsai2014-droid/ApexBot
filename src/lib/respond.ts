import type { ChatMode, Message, UserProfile } from "../types";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildFallbackArtwork(prompt: string): string {
  const label = escapeXml(prompt.slice(0, 42) || "ApexBot Concept");
  const svg = `<svg xmlns="http://w3.org" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0b0d12"/>
        <stop offset="55%" stop-color="#1d2554"/>
        <stop offset="100%" stop-color="#0d4a5e"/>
      </linearGradient>
      <linearGradient id="peak" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#6366f1"/>
        <stop offset="100%" stop-color="#22d3ee"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <circle cx="620" cy="120" r="140" fill="#22d3ee" opacity="0.16"/>
    <polygon points="400,90 565,330 485,330 400,200 315,330 235,330" fill="url(#peak)"/>
    <text x="400" y="395" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="20" text-anchor="middle">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export async function generateReply(
  prompt: string,
  mode: ChatMode,
  profile: UserProfile,
  apiEndpoint: string
): Promise<Omit<Message, "id" | "createdAt">> {
  if (apiEndpoint.trim()) {
    try {
      const res = await fetch(apiEndpoint.trim(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, mode, user: profile.name, purpose: profile.purpose }),
      });
      if (res.ok) {
        const data = (await res.json()) as Partial<Message>;
        if (data.text || data.code || data.diagram || data.imageDataUrl) {
          return {
            role: "assistant",
            mode,
            text: data.text ?? "",
            code: data.code,
            htmlPreview: data.htmlPreview,
            diagram: data.diagram,
            imageDataUrl: data.imageDataUrl,
          };
        }
      }
    } catch {
      // Fall through cleanly to local response
    }
  }

  if (mode === "Code") {
    const htmlPreview = `<div style="font-family:system-ui;padding:24px;background:#0b0d12;color:#e2e8f0;border-radius:12px;">
  <h3 style="margin:0 0 8px;color:#22d3ee;">ApexBot Live Card</h3>
  <p style="margin:0;opacity:.85;">Built for: ${escapeXml(prompt)}</p>
</div>`;
    return {
      role: "assistant",
      mode,
      text: `Here is a clean starter snippet tailored for ${profile.name} (${profile.purpose}):`,
      code: htmlPreview,
      htmlPreview,
    };
  }

  if (mode === "Image") {
    return {
      role: "assistant",
      mode,
      text: `Generated local SVG concept art for "${prompt}". Connect an API endpoint in Settings for photoreal renders.`,
      imageDataUrl: buildFallbackArtwork(prompt),
    };
  }

  if (mode === "Diagram") {
    const clean = prompt.slice(0, 28).replace(/["[\]]/g, "") || "User Goal";
    return {
      role: "assistant",
      mode,
      text: `Here is a structured workflow diagram for "${prompt}":`,
      diagram: `flowchart LR\n  A["${clean}"] --> B["Plan Steps"]\n  B --> C["Build & Test"]\n  C --> D["Ship Result"]`,
    };
  }

  return {
    role: "assistant",
    mode,
    text: `Got it, ${profile.name}. Working in ${mode} mode for ${profile.purpose}: break "${prompt}" into one clear milestone, verify inputs first, and iterate from a working version.`,
  };
}
