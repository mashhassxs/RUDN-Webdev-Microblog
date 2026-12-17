import type { Request, Response } from "express";
import type { ValidatedPostCreate, ValidatedPostPatch } from "../middleware/validatePost.ts";
import type { PostSort } from "../repositories/posts.repository.ts";
import * as postsService from "../services/posts.service.ts";
import { parsePositiveInt } from "./parsePositiveInt.ts";

const SORT_VALUES = new Set<PostSort>(["new", "old", "title"]);

function parseQueryInt(value: unknown): number | null {
  if (typeof value !== "string") {
    return null;
  }

  return parsePositiveInt(value);
}

export async function list(req: Request, res: Response) {
  const { authorId: authorIdRaw, q: qRaw, sort: sortRaw, limit: limitRaw, page: pageRaw } =
    req.query;

  let authorId: number | undefined;

  if (authorIdRaw !== undefined) {
    if (Array.isArray(authorIdRaw)) {
      res.status(400).json({ error: "authorId должен быть целым положительным числом" });
      return;
    }

    const parsed = parseQueryInt(authorIdRaw);

    if (parsed === null) {
      res.status(400).json({ error: "authorId должен быть целым положительным числом" });
      return;
    }

    authorId = parsed;
  }

  let q: string | undefined;

  if (qRaw !== undefined) {
    if (typeof qRaw !== "string") {
      res.status(400).json({ error: "q должен быть строкой" });
      return;
    }

    const trimmed = qRaw.trim();

    if (trimmed.length > 0) {
      q = trimmed;
    }
  }

  let sort: PostSort = "new";

  if (sortRaw !== undefined) {
    if (typeof sortRaw !== "string" || !SORT_VALUES.has(sortRaw as PostSort)) {
      res.status(400).json({ error: "sort может быть new, old или title" });
      return;
    }

    sort = sortRaw as PostSort;
  }

  let limit = 10;

  if (limitRaw !== undefined) {
    if (Array.isArray(limitRaw)) {
      res.status(400).json({ error: "limit должен быть целым числом от 1 до 50" });
      return;
    }

    const parsed = parseQueryInt(limitRaw);

    if (parsed === null || parsed > 50) {
      res.status(400).json({ error: "limit должен быть целым числом от 1 до 50" });
      return;
    }

    limit = parsed;
  }

  let page = 1;

  if (pageRaw !== undefined) {
    if (Array.isArray(pageRaw)) {
      res.status(400).json({ error: "page должен быть целым положительным числом" });
      return;
    }

    const parsed = parseQueryInt(pageRaw);

    if (parsed === null) {
      res.status(400).json({ error: "page должен быть целым положительным числом" });
      return;
    }

    page = parsed;
  }

  const posts = await postsService.list({ authorId, q, sort, limit, page });
  res.status(200).json(posts);
}

export async function getById(req: Request<{ id: string }>, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const post = await postsService.getById(id);

  if (post === null) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }

  res.status(200).json(post);
}

export async function create(req: Request, res: Response) {
  const { title, body, authorId } = req.body as ValidatedPostCreate;
  const result = await postsService.create(title, body, authorId);

  if ("kind" in result) {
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

  const fields = req.body as ValidatedPostPatch;
  const result = await postsService.patch(id, fields);

  if ("kind" in result) {
    res.status(404).json({ error: "Пост не найден" });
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

  const deleted = await postsService.remove(id);

  if (!deleted) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }

  res.status(204).end();
}
