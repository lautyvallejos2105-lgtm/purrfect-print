const sharp = require('sharp');
const path = require('path');

// Logo original del usuario (fondo azul marino oscuro ~#0D1B2A / #001F3F)
const inputPath = path.join(process.env.USERPROFILE, 'Downloads', 'logo.png');
const tempPath  = path.join(__dirname, '../frontend/public/logo_temp.png');
const finalPath = path.join(__dirname, '../frontend/public/logo.png');

async function removeDarkBackground() {
  console.log('📷 Cargando imagen original desde Downloads...');

  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const buf = Buffer.from(data);

  // Color del fondo: azul marino oscuro (#0D1B2A aprox)
  // Tolerancia amplia para capturar variaciones de sombra en el borde
  const TOLERANCE = 55;

  for (let i = 0; i < buf.length; i += channels) {
    const r = buf[i];
    const g = buf[i + 1];
    const b = buf[i + 2];

    // Detectar azul marino oscuro: r y g bajos, b relativamente mayor
    const isDarkBlue =
      r < (30 + TOLERANCE) &&
      g < (35 + TOLERANCE) &&
      b < (70 + TOLERANCE) &&
      b > r && b > g; // el azul domina

    // También capturar píxeles muy oscuros genéricos (casi negro)
    const isVeryDark = r < 25 && g < 25 && b < 45;

    if (isDarkBlue || isVeryDark) {
      // Suavizar bordes gradualmente según qué tan "azul marino" es
      const darkness = 255 - Math.max(r, g, b);
      const alpha = Math.max(0, 255 - darkness * 2);
      buf[i + 3] = Math.min(buf[i + 3], alpha);
    }
  }

  await sharp(buf, { raw: { width, height, channels } })
    .png({ compressionLevel: 9 })
    .toFile(tempPath);

  // Copiar temp sobre el logo final
  const fs = require('fs');
  fs.copyFileSync(tempPath, finalPath);
  fs.unlinkSync(tempPath);

  console.log(`✅ Fondo azul marino eliminado!`);
  console.log(`📐 Dimensiones: ${width}x${height}`);
  console.log(`📁 Guardado en: ${finalPath}`);
}

removeDarkBackground().catch(console.error);
