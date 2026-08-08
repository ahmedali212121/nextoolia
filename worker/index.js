export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      return Response.json({
        ok: true,
        service: "NexToolia PDF Tools"
      });
    }

    if (url.pathname === "/api/pdf-to-word" && request.method === "POST") {
      return Response.json({
        ok: false,
        error: "PDF conversion endpoint is being configured."
      }, { status: 501 });
    }

    return env.ASSETS.fetch(request);
  }
};
