const fs = require('fs');
const path = require('path');

// Create a simple SVG icon with PoE2 theme
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#1a1a2e;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#16213e;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#d4af37;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#f4d03f;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#d4af37;stop-opacity:1" />
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  
  <!-- Background -->
  <rect width="1024" height="1024" rx="200" fill="url(#bg)"/>
  
  <!-- Border -->
  <rect x="20" y="20" width="984" height="984" rx="180" fill="none" stroke="url(#gold)" stroke-width="8"/>
  
  <!-- Inner border decoration -->
  <rect x="40" y="40" width="944" height="944" rx="160" fill="none" stroke="url(#gold)" stroke-width="2" opacity="0.5"/>
  
  <!-- Shield shape -->
  <path d="M512 180 L700 280 L700 550 Q700 750 512 850 Q324 750 324 550 L324 280 Z" 
        fill="none" stroke="url(#gold)" stroke-width="8" filter="url(#glow)"/>
  
  <!-- Inner shield -->
  <path d="M512 220 L670 310 L670 540 Q670 720 512 810 Q354 720 354 540 L354 310 Z" 
        fill="url(#gold)" opacity="0.15"/>
  
  <!-- Arrow/Trade icon -->
  <g transform="translate(512, 480)" filter="url(#glow)">
    <!-- Left arrow -->
    <path d="M-120,-40 L-40,-40 L-40,-80 L40,0 L-40,80 L-40,40 L-120,40 Z" 
          fill="url(#gold)" transform="translate(-20, 0)"/>
    <!-- Right arrow -->
    <path d="M120,-40 L40,-40 L40,-80 L-40,0 L40,80 L40,40 L120,40 Z" 
          fill="url(#gold)" transform="translate(20, 0)"/>
  </g>
  
  <!-- Currency symbols -->
  <g transform="translate(512, 680)" fill="url(#gold)" opacity="0.8">
    <circle cx="-60" cy="0" r="25" fill="none" stroke="url(#gold)" stroke-width="4"/>
    <text x="-60" y="8" text-anchor="middle" font-size="24" font-weight="bold" fill="url(#gold)">D</text>
    
    <circle cx="0" cy="0" r="25" fill="none" stroke="url(#gold)" stroke-width="4"/>
    <text x="0" y="8" text-anchor="middle" font-size="24" font-weight="bold" fill="url(#gold)">C</text>
    
    <circle cx="60" cy="0" r="25" fill="none" stroke="url(#gold)" stroke-width="4"/>
    <text x="60" y="8" text-anchor="middle" font-size="24" font-weight="bold" fill="url(#gold)">E</text>
  </g>
  
  <!-- Corner decorations -->
  <g stroke="url(#gold)" stroke-width="4" fill="none" opacity="0.6">
    <path d="M100,100 L150,100 L150,150"/>
    <path d="M924,100 L874,100 L874,150"/>
    <path d="M100,924 L150,924 L150,874"/>
    <path d="M924,924 L874,924 L874,874"/>
  </g>
</svg>`;

// Write SVG file
const svgPath = path.join(__dirname, 'assets', 'icon.svg');
fs.writeFileSync(svgPath, svgIcon);
console.log('SVG icon created:', svgPath);

// Try to convert to PNG using sharp if available
async function convertToPng() {
  try {
    const sharp = require('sharp');
    const pngBuffer = await sharp(Buffer.from(svgIcon))
      .resize(1024, 1024)
      .png()
      .toBuffer();
    
    const pngPath = path.join(__dirname, 'assets', 'icon.png');
    fs.writeFileSync(pngPath, pngBuffer);
    console.log('PNG icon created:', pngPath);
    return true;
  } catch (e) {
    console.log('Sharp not available. Using SVG directly or convert manually.');
    console.log('You can convert the SVG to PNG using an online tool like:');
    console.log('https://convertio.co/svg-png/');
    return false;
  }
}

convertToPng();
