import type { Request, Response } from "express";
import type {
  ValidatedCommentCreate,
  ValidatedCommentPatch,
} from "../middleware/validateComment.ts";
import * as commentsService from "../services/comments.service.ts";
import { parsePositiveInt } from "./parsePositiveInt.ts";

export async function listByPost(req: Request<{ postId: string }>, res: Response) {
  const postId = parsePositiveInt(req.params.postId);

  if (postId === null) {
    res.status(400).json({ error: "postId должен быть целым положительным числом" });
    return;
  }

  const result = await commentsService.listByPost(postId);

  if ("kind" in result) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }

  res.status(200).json(result);
}

export async function create(req: Request<{ postId: string }>, res: Response) {
  const postId = parsePositiveInt(req.params.postId);

  if (postId === null) {
    res.status(400).json({ error: "postId должен быть целым положительным числом" });
    return;
  }

  const { body, authorId } = req.body as ValidatedCommentCreate;
  const result = await commentsService.create(postId, body, authorId);

  if ("kind" in result && result.kind === "not-found") {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }

  if ("kind" in result && result.kind === "author-missing") {
    res.status(400).json({ error: "Пользователь с таким authorId не найден" });
    return;
  }

  res.status(201).json(result);
}

export async function patch(req: Request<{ id: string }>, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const { body } = req.body as ValidatedCommentPatch;
  const result = await commentsService.patch(id, body);

  if ("kind" in result) {
    res.status(404).json({ error: "Комментарий не найден" });
    return;
  }

  res.status(200).json(result);
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const deleted = await commentsService.remove(id);

  if (!deleted) {
    res.status(404).json({ error: "Комментарий не найден" });
    return;
  }

  res.status(204).end();
}
