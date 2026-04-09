/**
 * @platform/{{name}}
 *
 * Package entry point — re-exports the public API.
 */

// Domain types (ArkType scope)
export { types, type HealthCheck, type ApiError, typeToJsonSchema, validate } from "./types"

// Client SDK
export { createClient, type ClientConfig } from "./client"

// OpenAPI generation
export type { OpenAPISpec, ApiOperation } from "./openapi"
export { generateOpenAPISpec, renderScalarHTML } from "./openapi"
