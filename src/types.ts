/**
 * @platform/{{name}} — Domain types
 *
 * Define domain types using ArkType scope. These types:
 * 1. Validate at runtime via ArkType
 * 2. Export as JSON Schema via .toJsonSchema()
 * 3. Generate the OpenAPI spec served at /docs
 *
 * @see https://arktype.io/docs
 */

import { scope } from "arktype"

/**
 * Domain scope — single source of truth for all types.
 *
 * ArkType scopes let types reference each other by name,
 * and export() produces runtime validators for each.
 */
export const types = scope({
  /** Health check response */
  HealthCheck: {
    status: "'healthy' | 'degraded' | 'unhealthy'",
    version: "string",
    "uptime?": "number",
  },

  /** Standard error envelope — serializable ArkErrors-compatible */
  ApiError: {
    error: "string",
    "details?": "string[]",
    "path?": "string",
  },

  // ── Add your domain types below ──────────────────────────
  //
  // MyEntity: {
  //   id: "string.uuid",
  //   name: "string >= 1",
  //   status: "'draft' | 'active' | 'archived'",
  //   createdAt: "string.date.iso",
  // },
  //
  // CreateMyEntity: {
  //   name: "string >= 1",
  // },
}).export()

// ── Inferred TypeScript types from ArkType scope ─────────────
export type HealthCheck = typeof types.HealthCheck.infer
export type ApiError = typeof types.ApiError.infer

/**
 * Generate JSON Schema for a named type from the scope.
 * Uses ArkType's built-in toJsonSchema with permissive fallback for
 * features without direct JSON Schema equivalents (morphs, narrows).
 */
export function typeToJsonSchema(typeName: keyof typeof types) {
  const t = types[typeName] as { toJsonSchema: (opts: unknown) => unknown }
  return t.toJsonSchema({ fallback: (ctx: { base: unknown }) => ctx.base })
}

/**
 * Validate data against a named scope type.
 * Returns the validated value or ArkErrors with flatProblemsByPath.
 */
export function validate(typeName: keyof typeof types, data: unknown) {
  const validator = types[typeName] as (data: unknown) => unknown
  return validator(data)
}
