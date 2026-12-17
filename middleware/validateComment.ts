import type { NextFunction, Request, Response } from "express";
import { asTrimmedString, requestBody } from "./readBody.ts";

export type ValidatedCommentCreate = {
  body: string;
  authorId: number;
};

export type ValidatedCommentPatch = {
  body: string;
};

function isPositiveInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function validateCreateComment(req: Request, res: Response, next: NextFunction) {
  const body = requestBody(req);

  if (body === null) {
    res.status(400).json({ error: "Тело запроса должно быть JSON-объектом" });
    return;
  }

  const text = asTrimmedString(body.body);

  if (text === null || text.length < 1 || text.length > 1000) {
    res.status(400).json({ error: "body обязателен и должен быть от 1 до 1000 символов" });
    return;
  }

  if (!isPositiveInt(body.authorId)) {
    res.status(400).json({ error: "authorId обязателен и должен быть целым положительным числом" });
    return;
  }

  req.body = { body: text, authorId: body.authorId } satisfies ValidatedCommentCreate;
  next();
}

export function validatePatchComment(req: Request, res: Response, next: NextFunction) {
  const body = requestBody(req);

  if (body === null) {
    res.status(400).json({ error: "Тело запроса должно быть JSON-объектом" });
    return;
  }

  if (!("body" in body)) {
    res.status(400).json({ error: "Поле body обязательно" });
    return;
  }

  const text = asTrimmedString(body.body);

  if (text === null || text.length < 1 || text.length > 1000) {
    res.status(400).json({ error: "body должен быть от 1 до 1000 символов" });
    return;
  }

  req.body = { body: text } satisfies ValidatedCommentPatch;
  next();
}
