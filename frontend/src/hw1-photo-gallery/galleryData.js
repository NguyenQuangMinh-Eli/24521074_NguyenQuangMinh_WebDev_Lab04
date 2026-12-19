function createSvgPlaceholder(title, accent, badge) {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-label="${safeTitle}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="${accent}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="680" cy="110" r="140" fill="rgba(255,255,255,0.08)"/>
    <rect x="48" y="48" width="180" height="36" rx="18" fill="rgba(255,255,255,0.16)"/>
    <text x="138" y="72" text-anchor="middle" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="16" font-weight="600" letter-spacing="1">${badge}</text>
    <text x="48" y="330" fill="#ffffff" font-family="system-ui, sans-serif" font-size="40" font-weight="700">${safeTitle}</text>
    <text x="48" y="376" fill="rgba(248,250,252,0.8)" font-family="system-ui, sans-serif" font-size="22">UIT-S3T Lab 04 Evidence Archive</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const GALLERY_CATEGORIES = ['all', 'evidence', 'arena', 'players'];

export const GALLERY_PHOTOS = [
  {
    id: 'ev-1',
    title: 'Match Replay Timestamp Audit',
    category: 'evidence',
    capturedAt: '2026-11-12T14:22:00Z',
    source: 'PUBG VN Tournament Log #408',
    summary: 'Frame-by-frame timestamp verification comparing player POV with observer feed.',
    alt: 'Evidence frame displaying match replay timestamp audit overlay',
    url: createSvgPlaceholder('Replay Timestamp Audit', '#1d4ed8', 'EVIDENCE'),
  },
  {
    id: 'ev-2',
    title: 'Comms Voice Channel Transcript',
    category: 'evidence',
    capturedAt: '2026-11-12T15:05:00Z',
    source: 'Tribunal Audio Archive #112',
    summary: 'Synchronized voice transcript verifying team callouts during final circle.',
    alt: 'Evidence exhibit showing synchronized comms voice channel transcript',
    url: createSvgPlaceholder('Voice Channel Transcript', '#0f766e', 'EVIDENCE'),
  },
  {
    id: 'ar-1',
    title: 'Ho Chi Minh Main Stage Booth',
    category: 'arena',
    capturedAt: '2026-11-10T18:40:00Z',
    source: 'Event Operations Photo #021',
    summary: 'Wide view of the competition stage lighting and soundproof player booths.',
    alt: 'Main stage esports arena booths under tournament lighting',
    url: createSvgPlaceholder('Main Stage Booth', '#7c2d12', 'ARENA'),
  },
  {
    id: 'ar-2',
    title: 'Referee Desk & Replay Station',
    category: 'arena',
    capturedAt: '2026-11-11T09:15:00Z',
    source: 'Event Operations Photo #054',
    summary: 'Dedicated referee monitoring console handling real-time integrity checks.',
    alt: 'Tournament referee desk equipped with replay monitoring screens',
    url: createSvgPlaceholder('Referee Replay Station', '#6d28d9', 'ARENA'),
  },
  {
    id: 'pl-1',
    title: 'Himass — Official Case Portrait',
    category: 'players',
    capturedAt: '2026-11-09T11:30:00Z',
    source: 'Roster Media Kit #07',
    summary: 'Verified roster headshot linked to Fair-Play Appeal Tribunal dossier.',
    alt: 'Official tournament case portrait of esports player Himass',
    url: createSvgPlaceholder('Himass Portrait', '#0369a1', 'PLAYER'),
  },
  {
    id: 'pl-2',
    title: 'TanVuu — Official Case Portrait',
    category: 'players',
    capturedAt: '2026-11-09T11:45:00Z',
    source: 'Roster Media Kit #09',
    summary: 'Verified roster headshot linked to Fair-Play Appeal Tribunal dossier.',
    alt: 'Official tournament case portrait of esports player TanVuu',
    url: createSvgPlaceholder('TanVuu Portrait', '#be123c', 'PLAYER'),
  },
];
