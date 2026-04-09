import { describe, expect, test } from "bun:test"
import { types, typeToJsonSchema, validate } from "../src/types"

describe("domain types", () => {
  test("HealthCheck validates correct data", () => {
    const result = types.HealthCheck({ status: "healthy", version: "0.1.0" })
    expect(result).toEqual({ status: "healthy", version: "0.1.0" })
  })

  test("HealthCheck rejects invalid status", () => {
    const result = types.HealthCheck({ status: "unknown", version: "0.1.0" })
    expect(result instanceof type.errors).toBe(true)
  })

  test("HealthCheck accepts optional uptime", () => {
    const result = types.HealthCheck({ status: "degraded", version: "1.0.0", uptime: 3600 })
    expect(result).toEqual({ status: "degraded", version: "1.0.0", uptime: 3600 })
  })

  test("toJsonSchema produces valid JSON Schema", () => {
    const schema = typeToJsonSchema("HealthCheck") as Record<string, unknown>
    expect(schema).toHaveProperty("type", "object")
    expect(schema).toHaveProperty("properties")
    expect(schema).toHaveProperty("required")
  })

  test("validate returns validated data for valid input", () => {
    const result = validate("HealthCheck", { status: "healthy", version: "1.0" })
    expect(result).toEqual({ status: "healthy", version: "1.0" })
  })
})

// Import type for instanceof check
import { type } from "arktype"
