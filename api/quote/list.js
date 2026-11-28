const { applyCors } = require("../../lib/cors");

module.exports = async function handler(req, res) {
  if (!applyCors(req, res)) {
    return res.status(403).json({ error: "Origem não permitida" });
  }

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, OPTIONS");
    return res.status(405).json({ error: "Método não permitido" });
  }

  const search = req.query.search;

  if (
    typeof search !== "string" ||
    search.trim().length < 1 ||
    search.length > 80
  ) {
    return res.status(400).json({ error: "Informe um termo de busca válido" });
  }

  const url = new URL("https://brapi.dev/api/quote/list");
  url.searchParams.set("search", search.trim());

  const headers = { Accept: "application/json" };

  // Se a chave estiver configurada, ela também é enviada pelo servidor.
  if (process.env.BRAPI_API_KEY) {
    headers.Authorization = `Bearer ${process.env.BRAPI_API_KEY}`;
  }

  try {
    const upstream = await fetch(url, { headers });
    const body = await upstream.text();

    res.setHeader(
      "Content-Type",
      upstream.headers.get("content-type") || "application/json"
    );
    res.setHeader("Cache-Control", "no-store");

    return res.status(upstream.status).send(body);
  } catch {
    return res.status(502).json({ error: "Falha ao consultar o provedor" });
  }
};
