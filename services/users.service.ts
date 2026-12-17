import * as usersRepository from "../repositories/users.repository.ts";
import type { EmailTaken, NotFound } from "../types/errors.ts";
import type { User } from "../types/user.ts";

export async function list(): Promise<User[]> {
  return usersRepository.findAll();
}

export async function getById(id: number): Promise<User | null> {
  return usersRepository.findById(id);
}

export async function create(
  email: string,
  displayName: string,
): Promise<User | EmailTaken> {
  const user = await usersRepository.insert(email, displayName);

  if (user === null) {
    return { kind: "email-taken" };
  }

  return user;
}

export async function patch(
  id: number,
  fields: { email?: string; displayName?: string },
): Promise<User | NotFound | EmailTaken> {
  const existing = await usersRepository.findById(id);

  if (existing === null) {
    return { kind: "not-found" };
  }

  const updated = await usersRepository.update(id, fields);

  if (updated === "email-taken") {
    return { kind: "email-taken" };
  }

  if (updated === null) {
    return { kind: "not-found" };
  }

  return updated;
}

export async function remove(id: number): Promise<boolean> {
  return usersRepository.deleteById(id);
}
