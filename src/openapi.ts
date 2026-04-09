/**
 * @platform/{{name}} — OpenAPI generation from domain types
 *
 * Generates OpenAPI 3.1.1 specs directly from the ArkType scope.
 * Each exported type becomes a schema in components/schemas,
 * and operations reference them via $ref.
 *
 * The spec is served at /openapi.json and rendered at /docs via Scalar.
 */

import { types, typeToJsonSchema } from "./types"

export interface OpenAPISpec {
  openapi: "3.1.1"
  info: { title: string; version: string; description?: string }
  paths: Record<string, Record<string, unknown>>
  components?: { schemas?: Record<string, unknown> }
  servers?: Array<{ url: string; description?: string }>
  tags?: Array<{ name: string; description?: string }>
}

export interface ApiOperation {
  /** URL path (e.g. "/entities") */
  path: string
  /** HTTP method */
  method: "get" | "post" | "put" | "patch" | "delete"
  /** OpenAPI operationId */
  operationId: string
  summary: string
  /** Name of the ArkType scope type for request body */
  inputType?: string
  /** Name of the ArkType scope type for response */
  outputType?: string
  tags?: string[]
}

/**
 * Generate OpenAPI 3.1.1 spec from domain types and operation definitions.
 *
 * Types are extracted from the ArkType scope via toJsonSchema().
 * Operations reference types as $ref to components/schemas.
 */
export function generateOpenAPISpec(
  name: string,
  version: string,
  operations: ApiOperation[] = [],
): OpenAPISpec {
  // Collect all referenced type names
  const referencedTypes = new Set<string>()
  for (const op of operations) {
    if (op.inputType) referencedTypes.add(op.inputType)
    if (op.outputType) referencedTypes.add(op.outputType)
  }
  // Always include HealthCheck and ApiError
  referencedTypes.add("HealthCheck")
  referencedTypes.add("ApiError")

  // Generate JSON Schema for each referenced type from ArkType scope
  const schemas: Record<string, unknown> = {}
  for (const typeName of referencedTypes) {
    if (typeName in types) {
      schemas[typeName] = typeToJsonSchema(typeName as keyof typeof types)
    }
  }

  // Build paths from operations
  const paths: Record<string, Record<string, unknown>> = {
    "/health": {
      get: {
        operationId: "healthCheck",
        summary: "Health check",
        tags: ["system"],
        responses: {
          "200": {
            description: "Service is healthy",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/HealthCheck" },
              },
            },
          },
        },
      },
    },
  }

  for (const op of operations) {
    const operation: Record<string, unknown> = {
      operationId: op.operationId,
      summary: op.summary,
      tags: op.tags ?? [name],
      responses: {
        "200": {
          description: "Success",
          content: op.outputType
            ? {
                "application/json": {
                  schema: { $ref: `#/components/schemas/${op.outputType}` },
                },
              }
            : undefined,
        },
        "400": {
          description: "Validation error",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ApiError" },
            },
          },
        },
      },
    }

    if (op.inputType) {
      operation.requestBody = {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: `#/components/schemas/${op.inputType}` },
          },
        },
      }
    }

    paths[op.path] ??= {}
    ;(paths[op.path] as Record<string, unknown>)[op.method] = operation
  }

  return {
    openapi: "3.1.1",
    info: {
      title: `@platform/${name}`,
      version,
      description: `API for @platform/${name}`,
    },
    paths,
    components: { schemas },
    tags: [
      { name: "system", description: "System endpoints" },
      { name, description: `${name} domain operations` },
    ],
  }
}

/**
 * Render Scalar API Reference HTML.
 * Embeds the spec inline — no extra static files needed.
 */
export function renderScalarHTML(spec: OpenAPISpec): string {
  return `<!doctype html>
<html>
<head>
  <title>${spec.info.title} — API Reference</title>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>body { margin: 0; }</style>
</head>
<body>
  <script id="api-reference" type="application/json">${JSON.stringify(spec)}</script>
  <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
</body>
</html>`
}
