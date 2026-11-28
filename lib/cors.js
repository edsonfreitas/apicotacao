function applyCors(req, res) {
  const origin = req.headers.origin;

  // Chamadas como curl podem não enviar Origin.
  if (!origin) return true;

  const allowedOrigins = (process.env.APP_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  if (!allowedOrigins.includes(origin)) {
    return false;
  }

  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  return true;
}

module.exports = { applyCors };
