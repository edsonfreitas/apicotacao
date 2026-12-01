
const { applyCors } = require("../../lib/cors");

module.exports = async function handler(req, res) {
  console.log("LIST API EXECUTADA");

  // 1. Aplicar CORS antes de qualquer resposta
  if (!applyCors(req, res)) {
    console.log("Origem bloqueada:", req.headers.origin);

    return res.status(403).json({
      error: "Origem não autorizada",
      origin: req.headers.origin || null,
    });
  }

  // 2. Tratar requisições de preflight
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  // 3. Permitir somente GET
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, OPTIONS");

    return res.status(405).json({
      error: "Método não permitido",
    });
  }

  // 4. Validar termo de pesquisa
  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim()
      : "";

  if (!search || search.length > 80) {
    return res.status(400).json({
      error: "Informe um termo de busca válido",
    });
  }

  // 5. Preparar consulta à BRAPI
  const url = new URL("https://brapi.dev/api/quote/list");

  url.searchParams.set("search", search);

  const headers = {
    Accept: "application/json",
  };

  if (process.env.BRAPI_API_KEY) {
    headers.Authorization = `Bearer ${process.env.BRAPI_API_KEY}`;
  }

  // 6. Consultar provedor com limite de tempo
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 12000);

  try {
    const upstream = await fetch(url.toString(), {
      method: "GET",
      headers,
      signal: controller.signal,
    });

    const body = await upstream.text();

    console.log(
      "BRAPI - Status:",
      upstream.status,
      "| Pesquisa:",
      search
    );

    // 7. Preservar resposta original da BRAPI
    res.setHeader(
      "Content-Type",
      upstream.headers.get("content-type") ||
        "application/json; charset=utf-8"
    );

    res.setHeader("Cache-Control", "no-store");

    return res.status(upstream.status).send(body);

  } catch (error) {
    console.error("Erro ao consultar BRAPI:", error);

    return res.status(
      error.name === "AbortError" ? 504 : 502
    ).json({
      error:
        error.name === "AbortError"
          ? "Tempo limite excedido ao consultar a BRAPI"
          : "Falha ao consultar o provedor de cotações",
    });

  } finally {
    clearTimeout(timeout);
  }
};
