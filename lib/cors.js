
const allowedOrigins = [
  'https://lemonchiffon-cormorant-944858.hostingersite.com',
  'http://localhost:5173',
  'http://localhost:3000',
];

export function cors(req, res) {
  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }

  res.setHeader('Vary', 'Origin');
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET, OPTIONS'
  );
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }

  return false;
}
