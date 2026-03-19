// 压缩 uploads 目录中的所有图片
// 运行: node scripts/compress-images.js

import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../uploads');

async function compressAllImages() {
  console.log('开始压缩图片...\n');

  const files = await fs.readdir(uploadsDir);
  const imageFiles = files.filter(f =>
    /\.(jpg|jpeg|png|webp)$/i.test(f) && !f.startsWith('compressed_')
  );

  console.log(`找到 ${imageFiles.length} 张图片待处理\n`);

  let totalSaved = 0;

  for (const file of imageFiles) {
    const inputPath = path.join(uploadsDir, file);
    const compressedName = `compressed_${file}`;
    const outputPath = path.join(uploadsDir, compressedName);

    try {
      // 获取原始大小
      const originalStat = await fs.stat(inputPath);
      const originalSize = originalStat.size;

      // 压缩 - 限制最大宽度 800px，质量降低确保不超过500KB
      const targetSize = 500 * 1024; // 500KB
      let quality = 80;
      let compressedBuffer;
      let width = 800;

      // 先尝试 800px + 质量80
      compressedBuffer = await sharp(inputPath)
        .resize(width, width, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality, mozjpeg: true })
        .toBuffer();

      // 如果还是超过500KB，逐步降低质量
      while (compressedBuffer.length > targetSize && quality > 30) {
        quality -= 10;
        compressedBuffer = await sharp(inputPath)
          .resize(width, width, { fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality, mozjpeg: true })
          .toBuffer();
      }

      // 如果质量降到30还是超过500KB，缩小尺寸
      if (compressedBuffer.length > targetSize) {
        width = 600;
        compressedBuffer = await sharp(inputPath)
          .resize(width, width, { fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 70, mozjpeg: true })
          .toBuffer();
      }

      if (compressedBuffer.length > targetSize) {
        width = 400;
        compressedBuffer = await sharp(inputPath)
          .resize(width, width, { fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 70, mozjpeg: true })
          .toBuffer();
      }

      await fs.writeFile(outputPath, compressedBuffer);

      // 获取压缩后大小
      const compressedStat = await fs.stat(outputPath);
      const compressedSize = compressedStat.size;
      const saved = originalSize - compressedSize;

      // 只有压缩后更小才替换
      if (compressedSize < originalSize) {
        const percent = ((saved / originalSize) * 100).toFixed(1);
        totalSaved += saved;

        console.log(`✓ ${file}`);
        console.log(`  原始: ${(originalSize / 1024).toFixed(1)}KB → 压缩: ${(compressedSize / 1024).toFixed(1)}KB`);
        console.log(`  节省: ${(saved / 1024).toFixed(1)}KB (${percent}%)\n`);

        // 删除原图，重命名压缩后的图
        await fs.unlink(inputPath);
        await fs.rename(outputPath, path.join(uploadsDir, file));
      } else {
        // 压缩后更大，保留原图
        await fs.unlink(outputPath);
        console.log(`- ${file} (已是最优，跳过)\n`);
      }

    } catch (err) {
      console.log(`✗ ${file}: ${err.message}`);
    }
  }

  console.log(`\n完成! 总共节省: ${(totalSaved / 1024 / 1024).toFixed(2)}MB`);
}

compressAllImages().catch(console.error);