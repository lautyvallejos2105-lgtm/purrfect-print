// Protección contra fuerza bruta en el login (por IP, en memoria).
// - Cada 5 intentos fallidos se bloquea el login:
//     5 fallos  -> 10 s
//     10 fallos -> 15 s
//     15 fallos -> 20 s ... (+5 s por cada bloque de 5 fallos)
// - Un login correcto reinicia el contador.
const attempts = new Map(); // ip -> { fails, lockedUntil, last }

const waitSeconds = (fails) => 10 + 5 * (fails / 5 - 1);

// Limpieza de registros viejos (1 hora sin actividad)
setInterval(() => {
  const now = Date.now();
  for (const [ip, a] of attempts) {
    if (now - a.last > 60 * 60 * 1000 && now > a.lockedUntil) attempts.delete(ip);
  }
}, 10 * 60 * 1000).unref();

const loginLimiter = (req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  const entry = attempts.get(ip) || { fails: 0, lockedUntil: 0, last: now };

  if (entry.lockedUntil > now) {
    const retryAfter = Math.ceil((entry.lockedUntil - now) / 1000);
    res.set('Retry-After', String(retryAfter));
    return res.status(429).json({
      message: `Demasiados intentos fallidos. Esperá ${retryAfter} segundos para volver a intentar.`,
      retryAfter,
    });
  }

  res.on('finish', () => {
    const e = attempts.get(ip) || { fails: 0, lockedUntil: 0, last: Date.now() };
    e.last = Date.now();
    if (res.statusCode === 200) {
      attempts.delete(ip);
      return;
    }
    if (res.statusCode === 401) {
      e.fails += 1;
      if (e.fails % 5 === 0) {
        e.lockedUntil = Date.now() + waitSeconds(e.fails) * 1000;
      }
      attempts.set(ip, e);
    }
  });

  next();
};

module.exports = loginLimiter;
