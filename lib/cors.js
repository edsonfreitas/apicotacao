function applyCors(req, res) {
  const origin = req.headers.origin;

  const allowedOrigins = [
    "https://lemonchiffon-cormorant-944858.hostingersite.com",
    ...(process.env.APP_ORIGINS || "")
      .split(",")
      .map(value => value.trim())
      .filter(Boolean)
  ];

  console.log("CORS - Origin recebida:", origin);
  console.log("CORS - Origens permitidas:", allowedOrigins);

  if (origin && !allowedOrigins.includes(origin)) {
    console.log("CORS - BLOQUEADO:", origin);
    return false;
  }

  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return true;
  }

  return true;
}

module.exports = { applyCors };
