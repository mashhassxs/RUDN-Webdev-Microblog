import type { NextFunction, Request, Response } from "express";
import { asTrimmedString, requestBody } from "./readBody.ts";

function isEmail(value: string): boolean {
  if (value.includes(" ")) {
    return false;
  }

  const parts = value.split("@");

  return parts.length === 2 && parts[0].length >= 1 && parts[1].length >= 1;
}

export type ValidatedUserCreate = {
  email: string;
  displayName: string;
};

export type ValidatedUserPatch = {
  email?: string;
  displayName?: string;
};

export function validateCreateUser(req: Request, res: Response, next: NextFunction) {
  const body = requestBody(req);

  if (body === null) {
    res.status(400).json({ error: "Тело запроса должно быть JSON-объектом" });
    return;
  }

  const email = asTrimmedString(body.email);

  if (email === null || !isEmail(email)) {
    res.status(400).json({ error: "email обязателен: один символ @, без пробелов, непустые части" });
    return;
  }

  const displayName = asTrimmedString(body.displayName);

  if (displayName === null || displayName.length < 1 || displayName.length > 50) {
    res.status(400).json({ error: "displayName обязателен и должен быть от 1 до 50 символов" });
    return;
  }

  req.body = { email, displayName } satisfies ValidatedUserCreate;
  next();
}

export function validatePatchUser(req: Request, res: Response, next: NextFunction) {
  const body = requestBody(req);

  if (body === null) {
    res.status(400).json({ error: "Тело запроса должно быть JSON-объектом" });
    return;
  }

  const patch: ValidatedUserPatch = {};

  if ("email" in body) {
    const email = asTrimmedString(body.email);

    if (email === null || !isEmail(email)) {
      res.status(400).json({ error: "email: один символ @, без пробелов, непустые части" });
      return;
    }

    patch.email = email;
  }

  if ("displayName" in body) {
    const displayName = asTrimmedString(body.displayName);

    if (displayName === null || displayName.length < 1 || displayName.length > 50) {
      res.status(400).json({ error: "displayName должен быть от 1 до 50 символов" });
      return;
    }

    patch.displayName = displayName;
  }

  if (patch.email === undefined && patch.displayName === undefined) {
    res.status(400).json({ error: "Нужно передать email, displayName или оба поля" });
    return;
  }

  req.body = patch;
  next();
}
