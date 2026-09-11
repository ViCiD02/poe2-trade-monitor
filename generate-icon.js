const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0d0d1a;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#1a1a2e;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#b8860b;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#daa520;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#b8860b;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="goldLight" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#daa520;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#ffd700;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#daa520;stop-opacity:1" />
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="shadow">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000" flood-opacity="0.5"/>
    </filter>
  </defs>
  
  <!-- Background -->
  <rect width="1024" height="1024" rx="180" fill="url(#bg)"/>
  
  <!-- Outer border -->
  <rect x="30" y="30" width="964" height="964" rx="160" fill="none" stroke="url(#gold)" stroke-width="6" opacity="0.6"/>
  
  <!-- Inner ornate border -->
  <rect x="60" y="60" width="904" height="904" rx="140" fill="none" stroke="url(#gold)" stroke-width="2" opacity="0.3"/>
  
  <!-- Corner ornaments -->
  <g stroke="url(#gold)" stroke-width="4" fill="none" opacity="0.5">
    <path d="M140,140 L200,140 L200,200 M140,140 L140,200"/>
    <path d="M884,140 L824,140 L824,200 M884,140 L884,200"/>
    <path d="M140,884 L200,884 L200,824 M140,884 L140,824"/>
    <path d="M884,884 L824,884 L824,824 M884,884 L884,824"/>
  </g>
  
  <!-- Merchant Scale / Balance -->
  <g transform="translate(512, 420)" filter="url(#glow)">
    <!-- Central pillar -->
    <rect x="-8" y="-120" width="16" height="240" fill="url(#gold)" rx="4"/>
    
    <!-- Crossbar -->
    <rect x="-200" y="-120" width="400" height="12" fill="url(#gold)" rx="6"/>
    
    <!-- Top ornament -->
    <circle cx="0" cy="-140" r="24" fill="url(#goldLight)" filter="url(#shadow)"/>
    <circle cx="0" cy="-140" r="16" fill="#0d0d1a"/>
    <circle cx="0" cy="-140" r="8" fill="url(#gold)"/>
    
    <!-- Left pan -->
    <path d="M-200,-108 L-280,40 Q-280,80 -200,80 L-120,80 Q-40,80 -40,40 L-120,-108" 
          fill="none" stroke="url(#gold)" stroke-width="6"/>
    <line x1="-200" y1="-108" x2="-160" y2="-20" stroke="url(#gold)" stroke-width="4"/>
    <line x1="-200" y1="-108" x2="-120" y2="-20" stroke="url(#gold)" stroke-width="4"/>
    
    <!-- Right pan -->
    <path d="M200,-108 L120,40 Q120,80 200,80 L280,80 Q360,80 360,40 L280,-108" 
          fill="none" stroke="url(#gold)" stroke-width="6"/>
    <line x1="200" y1="-108" x2="160" y2="-20" stroke="url(#gold)" stroke-width="4"/>
    <line x1="200" y1="-108" x2="240" y2="-20" stroke="url(#gold)" stroke-width="4"/>
    
    <!-- Divine orb in left pan -->
    <circle cx="-160" cy="0" r="28" fill="url(#goldLight)" opacity="0.9"/>
    <circle cx="-160" cy="0" r="20" fill="#0d0d1a"/>
    <text x="-160" y="8" text-anchor="middle" font-size="24" font-weight="bold" fill="url(#gold)">D</text>
    
    <!-- Chaos orb in right pan -->
    <circle cx="240" cy="0" r="24" fill="url(#gold)" opacity="0.8"/>
    <circle cx="240" cy="0" r="16" fill="#0d0d1a"/>
    <text x="240" y="6" text-anchor="middle" font-size="20" font-weight="bold" fill="url(#gold)">C</text>
  </g>
  
  <!-- Top banner text -->
  <text x="512" y="200" text-anchor="middle" font-family="serif" font-size="64" font-weight="bold" fill="url(#goldLight)" filter="url(#glow)" letter-spacing="8">PoE2</text>
  
  <!-- Bottom text -->
  <text x="512" y="820" text-anchor="middle" font-family="serif" font-size="48" font-weight="bold" fill="url(#gold)" letter-spacing="4">TRADE</text>
  <text x="512" y="880" text-anchor="middle" font-family="serif" font-size="36" fill="url(#gold)" opacity="0.7" letter-spacing="12">MONITOR</text>
  
  <!-- Decorative lines under text -->
  <line x1="300" y1="835" x2="724" y2="835" stroke="url(#gold)" stroke-width="2" opacity="0.4"/>
</svg>`;

async function generateIcon() {
  const pngBuffer = await sharp(Buffer.from(svgIcon))
    .resize(1024, 1024)
    .png()
    .toBuffer();
  
  const pngPath = path.join(__dirname, 'assets', 'icon.png');
  fs.writeFileSync(pngPath, pngBuffer);
  console.log('New icon created:', pngPath);
}

generateIcon().catch(console.error);
