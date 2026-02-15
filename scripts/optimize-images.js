import sharp from 'sharp';
import { readdir, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const inputDir = path.join(__dirname, '../public/assets');
const outputDir = path.join(__dirname, '../public/assets/optimized');

// Ensure output directory exists
if (!existsSync(outputDir)) {
    await mkdir(outputDir, { recursive: true });
}

async function optimizeImages() {
    try {
        const files = await readdir(inputDir);
        const imageFiles = files.filter(file =>
            /\.(jpg|jpeg|png)$/i.test(file)
        );

        console.log(`Found ${imageFiles.length} images to optimize...`);

        for (const file of imageFiles) {
            const inputPath = path.join(inputDir, file);
            const baseName = path.parse(file).name;

            // Generate WebP version
            const webpPath = path.join(outputDir, `${baseName}.webp`);
            await sharp(inputPath)
                .webp({ quality: 85, effort: 6 })
                .toFile(webpPath);

            console.log(`✓ Created WebP: ${baseName}.webp`);

            // Generate optimized PNG/JPG version
            const ext = path.parse(file).ext.toLowerCase();
            const optimizedPath = path.join(outputDir, file);

            if (ext === '.png') {
                await sharp(inputPath)
                    .png({ quality: 85, compressionLevel: 9 })
                    .toFile(optimizedPath);
            } else {
                await sharp(inputPath)
                    .jpeg({ quality: 85, progressive: true })
                    .toFile(optimizedPath);
            }

            console.log(`✓ Optimized: ${file}`);
        }

        console.log('\n✅ All images optimized successfully!');
    } catch (error) {
        console.error('Error optimizing images:', error);
        process.exit(1);
    }
}

optimizeImages();
