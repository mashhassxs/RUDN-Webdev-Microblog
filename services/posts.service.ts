import * as postsRepository from "../repositories/posts.repository.ts";
import type { PostListQuery } from "../repositories/posts.repository.ts";
import * as usersRepository from "../repositories/users.repository.ts";
import type { NotFound } from "../types/errors.ts";
import type { Post } from "../types/post.ts";

export type AuthorMissing = { kind: "author-missing" };

export async function list(query: PostListQuery): Promise<Post[]> {
  return postsRepository.findMany(query);
}

export async function getById(id: number): Promise<Post | null> {
  return postsRepository.findById(id);
}

export async function create(
  title: string,
  body: string,
  authorId: number,
): Promise<Post | AuthorMissing> {
  const authorExists = await usersRepository.existsById(authorId);

  if (!authorExists) {
    return { kind: "author-missing" };
  }

  return postsRepository.insert(title, body, authorId);
}

export async function patch(
  id: number,
  fields: { title?: string; body?: string },
): Promise<Post | NotFound> {
  const updated = await postsRepository.update(id, fields);

  if (updated === null) {
    return { kind: "not-found" };
  }

  return updated;
}

export async function remove(id: number): Promise<boolean> {
  return postsRepository.deleteById(id);
}
