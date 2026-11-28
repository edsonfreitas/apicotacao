require("dotenv").config({
  path: require("path").resolve(process.cwd(), ".env.local"),
});

const { applyCors } = require("../../../lib/cors");

module.exports = async function handler(req, res) {
  if (!applyCors(req, res)) {
    return res.status(403).json({
      error: "Origem não permitida",
    });
  }

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, OPTIONS");

    return res.status(405).json({
      error: "Método não permitido",
    });
  }

  const apiKey = process.env.BRAPI_API_KEY;

  if (!apiKey) {
    console.error("BRAPI_API_KEY não encontrada");

    return res.status(500).json({
      error: "Configuração do servidor incompleta",
    });
  }

  const symbols = req.query.symbols;

  const validSymbols =
    typeof symbols === "string" &&
    symbols.length <= 160 &&
    /^[A-Za-z0-9.-]{1,15}(,[A-Za-z0-9.-]{1,15}){0,9}$/.test(symbols);

  if (!validSymbols) {
    return res.status(400).json({
      error: "Parâmetro symbols inválido",
    });
  }

  const url = new URL("https://brapi.dev/api/v2/stocks/quote");

  url.searchParams.set("symbols", symbols);

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 12000);

  try {
    const upstream = await fetch(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    const body = await upstream.text();

    console.log("Status brapi:", upstream.status);

    res.setHeader(
      "Content-Type",
      upstream.headers.get("content-type") || "application/json",
    );

    res.setHeader("Cache-Control", "no-store");

    return res.status(upstream.status).send(body);
  } catch (error) {
    console.error("Erro ao consultar brapi:", error);

    return res.status(error.name === "AbortError" ? 504 : 502).json({
      error:
        error.name === "AbortError"
          ? "Tempo limite excedido ao consultar a brapi"
          : "Falha ao consultar o provedor",
    });
  } finally {
    clearTimeout(timeout);
  }
};
