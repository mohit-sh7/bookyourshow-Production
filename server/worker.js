import { httpServerHandler } from "cloudflare:node";
import "./server.js";
import { releaseDB } from "./configs/db.js";

const handler = httpServerHandler({ port: 3000 });

export default {
  async fetch(request, env, ctx) {
    const response = await handler.fetch(request, env, ctx);
    await releaseDB().catch(() => {});
    return response;
  },
};
