import type { NextFunction, Request, Response } from "express";
import { asTrimmedString, requestBody } from "./readBody.ts";

export type ValidatedPostCreate = {
  title: string;
  body: string;
  authorId: number;
};

export type ValidatedPostPatch = {
  title?: string;
  body?: string;
};

function isPositiveInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function validateCreatePost(req: Request, res: Response, next: NextFunction) {
  const body = requestBody(req);

  if (body === null) {
    res.status(400).json({ error: "Тело запроса должно быть JSON-объектом" });
    return;
  }

  const title = asTrimmedString(body.title);

  if (title === null || title.length < 1 || title.length > 100) {
    res.status(400).json({ error: "title обязателен и должен быть от 1 до 100 символов" });
    return;
  }

  const text = asTrimmedString(body.body);

  if (text === null || text.length < 1 || text.length > 5000) {
    res.status(400).json({ error: "body обязателен и должен быть от 1 до 5000 символов" });
    return;
  }

  if (!isPositiveInt(body.authorId)) {
    res.status(400).json({ error: "authorId обязателен и должен быть целым положительным числом" });
    return;
  }

  req.body = { title, body: text, authorId: body.authorId } satisfies ValidatedPostCreate;
  next();
}

export function validatePatchPost(req: Request, res: Response, next: NextFunction) {
  const body = requestBody(req);

  if (body === null) {
    res.status(400).json({ error: "Тело запроса должно быть JSON-объектом" });
    return;
  }

  const patch: ValidatedPostPatch = {};

  if ("title" in body) {
    const title = asTrimmedString(body.title);

    if (title === null || title.length < 1 || title.length > 100) {
      res.status(400).json({ error: "title должен быть от 1 до 100 символов" });
      return;
    }

    patch.title = title;
  }

  if ("body" in body) {
    const text = asTrimmedString(body.body);

    if (text === null || text.length < 1 || text.length > 5000) {
      res.status(400).json({ error: "body должен быть от 1 до 5000 символов" });
      return;
    }

    patch.body = text;
  }

  if (patch.title === undefined && patch.body === undefined) {
    res.status(400).json({ error: "Нужно передать title, body или оба поля" });
    return;
  }

  req.body = patch;
  next();
}
