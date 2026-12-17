const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const sharp = require('sharp');

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const MB = 1024 * 1024;

// extensiÃ³n -> mimetypes aceptados
const IMAGES = {
  '.jpg': ['image/jpeg'], '.jpeg': ['image/jpeg'], '.png': ['image/png'],
  '.webp': ['image/webp'], '.gif': ['image/gif'],
  '.avif': ['image/avif'], '.jfif': ['image/jpeg'],

};
const VIDEOS = {
  '.mp4': ['video/mp4'], '.webm': ['video/webm'], '.mov': ['video/quicktime'], '.ogg': ['video/ogg'],
};

// Firmas (magic bytes) para comprobar que el contenido real coincide
const SIGNATURES = {
  '.jpg': (b) => b[0] === 0xff && b[1] === 0xd8,
  '.jpeg': (b) => b[0] === 0xff && b[1] === 0xd8,
  '.jfif': (b) => b[0] === 0xff && b[1] === 0xd8,
  '.avif': (b) => b.slice(4, 8).toString() === 'ftyp',
  '.png': (b) => b.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  '.gif': (b) => b.slice(0, 3).toString() === 'GIF',
  '.webp': (b) => b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP',
  '.mp4': (b) => b.slice(4, 8).toString() === 'ftyp',
  '.mov': (b) => b.slice(4, 8).toString() === 'ftyp' || b.slice(4, 8).toString() === 'moov',
  '.webm': (b) => b.slice(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])),
  '.ogg': (b) => b.slice(0, 4).toString() === 'OggS',
};

const makeUpload = (allowed, maxSize, label) =>
  multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, uploadDir),
      filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `${file.fieldname}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
      },
    }),
    limits: { fileSize: maxSize, files: 1 },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (allowed[ext] && allowed[ext].includes(file.mimetype)) return cb(null, true);
      cb(new Error(`Tipo de archivo no permitido. Solo ${label}.`));
    },
  });

const imageUpload = makeUpload(IMAGES, 5 * MB, 'imÃ¡genes JPG, PNG, WEBP o GIF (mÃ¡x. 5 MB)');
const mediaUpload = makeUpload({ ...IMAGES, ...VIDEOS }, 50 * MB, 'imÃ¡genes o videos MP4, WEBM, MOV, OGG (mÃ¡x. 50 MB)');

// Middleware: sube, valida el contenido real y responde 400 si algo estÃ¡ mal
const wrap = (instance) => (field) => (req, res, next) => {
  instance.single(field)(req, res, (err) => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE'
        ? 'El archivo supera el tamaÃ±o mÃ¡ximo permitido.'
        : err.message;
      return res.status(400).json({ message });
    }
    if (req.file) {
      const ext = path.extname(req.file.filename).toLowerCase();
      let ok = false;
      try {
        const fd = fs.openSync(req.file.path, 'r');
        const buf = Buffer.alloc(16);
        fs.readSync(fd, buf, 0, 16, 0);
        fs.closeSync(fd);
        // Imágenes (salvo GIF): las valida sharp al convertir, así se aceptan aunque la extensión no coincida
        ok = (IMAGES[ext] && ext !== '.gif') ? true : (SIGNATURES[ext] ? SIGNATURES[ext](buf) : false);
      } catch (e) { ok = false; }
      if (!ok) {
        fs.unlink(req.file.path, () => {});
        return res.status(400).json({ message: 'El contenido del archivo no coincide con su tipo.' });
      }
    }
    if (!req.file) return next();

    // Convierte imágenes a WebP (máx. 1200px) y borra el original. GIF/videos se dejan igual.
    const ext = path.extname(req.file.filename).toLowerCase();
    if (!IMAGES[ext] || ext === '.gif') return next();
    const outName = req.file.filename.replace(/\.[^.]+$/, '.webp');
    const outPath = path.join(uploadDir, outName);
    sharp(req.file.path)
      .rotate()
      .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(outPath)
      .then(() => {
        fs.unlink(req.file.path, () => {});
        req.file.filename = outName;
        req.file.path = outPath;
        req.file.mimetype = 'image/webp';
        next();
      })
      .catch(() => {
        fs.unlink(req.file.path, () => {});
        fs.unlink(outPath, () => {});
        res.status(400).json({ message: 'No se pudo procesar la imagen.' });
      });
  });
};

// Subida de múltiples imágenes (ej. banner gigante + imagen secundaria en Quiénes Somos)
const bannerImageUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${file.fieldname}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    },
  }),
  limits: { fileSize: 10 * MB, files: 2 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (IMAGES[ext] && IMAGES[ext].includes(file.mimetype)) return cb(null, true);
    cb(new Error('Tipo de archivo no permitido. Solo imágenes JPG, PNG, WEBP, AVIF o GIF (máx. 10 MB).'));
  },
});

const aboutFields = (req, res, next) => {
  bannerImageUpload.fields([
    { name: 'banner', maxCount: 1 },
    { name: 'imagen', maxCount: 1 },
  ])(req, res, async (err) => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE'
        ? 'La imagen supera el tamaño máximo permitido (10 MB).'
        : err.message;
      return res.status(400).json({ message });
    }
    const allFiles = [
      ...(req.files?.banner || []),
      ...(req.files?.imagen || []),
    ];
    for (const file of allFiles) {
      const ext = path.extname(file.filename).toLowerCase();
      if (ext === '.gif') {
        try {
          const fd = fs.openSync(file.path, 'r');
          const buf = Buffer.alloc(16);
          fs.readSync(fd, buf, 0, 16, 0);
          fs.closeSync(fd);
          if (!SIGNATURES['.gif'](buf)) throw new Error('bad gif');
        } catch {
          fs.unlink(file.path, () => {});
          return res.status(400).json({ message: 'El contenido del GIF no es válido.' });
        }
        continue;
      }
      const isBanner = file.fieldname === 'banner';
      const maxW = isBanner ? 2400 : 1400;
      const maxH = isBanner ? 1400 : 1400;
      const outName = file.filename.replace(/\.[^.]+$/, '.webp');
      const outPath = path.join(uploadDir, outName);
      try {
        await sharp(file.path)
          .rotate()
          .resize({ width: maxW, height: maxH, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 84 })
          .toFile(outPath);
        fs.unlink(file.path, () => {});
        file.filename = outName;
        file.path = outPath;
        file.mimetype = 'image/webp';
      } catch {
        fs.unlink(file.path, () => {});
        fs.unlink(outPath, () => {});
        return res.status(400).json({ message: 'No se pudo procesar una de las imágenes subidas.' });
      }
    }
    next();
  });
};

// 'imagen' (productos) -> solo imágenes | 'archivo' (anuncios) -> imágenes y videos
module.exports = {
  single: (field) => (field === 'archivo' ? wrap(mediaUpload)(field) : wrap(imageUpload)(field)),
  aboutFields,
};

