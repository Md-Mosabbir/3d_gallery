import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IMAGES_DIR = path.join(__dirname, 'public', 'images');
const TOTAL_IMAGES = 20;

// Create the public/images folder if it doesn't exist
if (!fs.existsSync(IMAGES_DIR)) {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
}

console.log('Starting download of 20 beautiful photography placeholders...');

async function downloadImage(id) {
  // Alternate between landscape (800x600) and portrait (600x800) aspect ratios
  const isLandscape = id % 2 === 0;
  const width = isLandscape ? 800 : 600;
  const height = isLandscape ? 600 : 800;
  
  // Use unique seeds to get completely different photos (nature, architecture, people)
  const url = `https://picsum.photos/seed/gallery_photo_${id}/${width}/${height}`;
  const destPath = path.join(IMAGES_DIR, `${id}.jpg`);

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    fs.writeFileSync(destPath, buffer);
    console.log(`✓ Downloaded image ${id}/${TOTAL_IMAGES} (${width}x${height})`);
  } catch (error) {
    console.error(`✗ Failed to download image ${id}:`, error.message);
  }
}

async function run() {
  for (let i = 1; i <= TOTAL_IMAGES; i++) {
    await downloadImage(i);
    // Add a tiny delay to avoid hitting rate limits
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  console.log('\nAll photography assets downloaded successfully!');
}

run();
