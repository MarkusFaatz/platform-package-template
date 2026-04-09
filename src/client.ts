/**
 * @platform/{{name}} — Client SDK
 *
 * Typed client for consuming the API.
 * Used by other packages and applications.
 */

import type { HealthCheck } from "./types"

export interface ClientConfig {
  /** Base URL of the API (e.g. "http://localhost:3000") */
  baseUrl: string
  /** Request timeout in milliseconds (default: 5000) */
  timeoutMs?: number
}

export function createClient(config: ClientConfig) {
  const { baseUrl, timeoutMs = 5000 } = config

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${baseUrl}${path}`, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: res.statusText }))
      throw Object.assign(new Error((body as { error?: string }).error ?? res.statusText), {
        status: res.status,
        body,
      })
    }
    return res.json() as Promise<T>
  }

  return {
    healthCheck: () => request<HealthCheck>("/health"),

    // Add typed methods for your operations:
    // createEntity: (input: CreateMyEntity) =>
    //   request<MyEntity>("/entities", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify(input),
    //   }),
  }
}
