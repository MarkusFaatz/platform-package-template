/**
 * @platform/{{name}} — Server
 *
 * Bun.serve() API with:
 * - Domain-typed request validation via ArkType
 * - OpenAPI 3.1.1 spec generated from domain definitions
 * - Scalar API docs at /docs
 *
 * Run: bun run --hot src/server.ts
 */

import { generateOpenAPISpec, renderScalarHTML, type ApiOperation } from "./openapi"
import { types, type HealthCheck } from "./types"

const PORT = Number(Bun.env.PORT ?? 3000)
const PKG_NAME = "{{name}}"
const PKG_VERSION = "0.1.0"
const startedAt = Date.now()

// ── Define API operations (reference ArkType scope types) ─────
const operations: ApiOperation[] = [
  // Example:
  // {
  //   path: "/entities",
  //   method: "post",
  //   operationId: "createEntity",
  //   summary: "Create a new entity",
  //   inputType: "CreateMyEntity",
  //   outputType: "MyEntity",
  // },
]

// Generate spec from domain types at startup
const spec = generateOpenAPISpec(PKG_NAME, PKG_VERSION, operations)
const docsHtml = renderScalarHTML(spec)

Bun.serve({
  port: PORT,
  fetch(req) {
    const { pathname } = new URL(req.url)

    // Health check
    if (pathname === "/health") {
      const body: HealthCheck = {
        status: "healthy",
        version: PKG_VERSION,
        uptime: Math.floor((Date.now() - startedAt) / 1000),
      }
      return Response.json(body)
    }

    // OpenAPI spec (JSON)
    if (pathname === "/openapi.json") {
      return Response.json(spec)
    }

    // Scalar API docs
    if (pathname === "/docs") {
      return new Response(docsHtml, {
        headers: { "content-type": "text/html; charset=utf-8" },
      })
    }

    return Response.json({ error: "Not Found" }, { status: 404 })
  },
})

console.log(`@platform/${PKG_NAME} listening on http://localhost:${PORT}`)
console.log(`  API docs: http://localhost:${PORT}/docs`)
