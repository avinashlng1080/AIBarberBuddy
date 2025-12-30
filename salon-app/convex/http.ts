import { httpRouter } from "convex/server";
import { mipsCallback } from "./payments/webhooks";

const http = httpRouter();

// MIPS payment callback
http.route({
  path: "/webhooks/mips",
  method: "GET",
  handler: mipsCallback,
});

http.route({
  path: "/webhooks/mips",
  method: "POST",
  handler: mipsCallback,
});

export default http;
