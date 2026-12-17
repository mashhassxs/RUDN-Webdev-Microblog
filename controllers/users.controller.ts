import type { Request, Response } from "express";
import type { ValidatedUserCreate, ValidatedUserPatch } from "../middleware/validateUser.ts";
import * as usersService from "../services/users.service.ts";
import { parsePositiveInt } from "./parsePositiveInt.ts";

export async function list(_req: Request, res: Response) {
  const users = await usersService.list();
  res.status(200).json(users);
}

export async function getById(req: Request<{ id: string }>, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const user = await usersService.getById(id);

  if (user === null) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }

  res.status(200).json(user);
}

export async function create(req: Request, res: Response) {
  const { email, displayName } = req.body as ValidatedUserCreate;
  const result = await usersService.create(email, displayName);

  if ("kind" in result) {
    res.status(409).json({ error: "Пользователь с таким email уже есть" });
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

  const fields = req.body as ValidatedUserPatch;
  const result = await usersService.patch(id, fields);

  if ("kind" in result && result.kind === "not-found") {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }

  if ("kind" in result && result.kind === "email-taken") {
    res.status(409).json({ error: "Пользователь с таким email уже есть" });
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

  const deleted = await usersService.remove(id);

  if (!deleted) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }

  res.status(204).end();
}
