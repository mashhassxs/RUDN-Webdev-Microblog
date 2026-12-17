import type { Request } from "express";

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function asTrimmedString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  return value.trim();
}

export function requestBody(req: Request): Record<string, unknown> | null {
  if (!isPlainObject(req.body)) {
    return null;
  }

  return req.body;
}
