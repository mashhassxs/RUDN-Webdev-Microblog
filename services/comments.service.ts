import * as commentsRepository from "../repositories/comments.repository.ts";
import * as postsRepository from "../repositories/posts.repository.ts";
import * as usersRepository from "../repositories/users.repository.ts";
import type { NotFound } from "../types/errors.ts";
import type { Comment } from "../types/comment.ts";

export type AuthorMissing = { kind: "author-missing" };

export async function listByPost(postId: number): Promise<Comment[] | NotFound> {
  const postExists = await postsRepository.existsById(postId);

  if (!postExists) {
    return { kind: "not-found" };
  }

  return commentsRepository.findByPostId(postId);
}

export async function create(
  postId: number,
  body: string,
  authorId: number,
): Promise<Comment | NotFound | AuthorMissing> {
  const postExists = await postsRepository.existsById(postId);

  if (!postExists) {
    return { kind: "not-found" };
  }

  const authorExists = await usersRepository.existsById(authorId);

  if (!authorExists) {
    return { kind: "author-missing" };
  }

  return commentsRepository.insert(postId, body, authorId);
}

export async function patch(id: number, body: string): Promise<Comment | NotFound> {
  const updated = await commentsRepository.updateBody(id, body);

  if (updated === null) {
    return { kind: "not-found" };
  }

  return updated;
}

export async function remove(id: number): Promise<boolean> {
  return commentsRepository.deleteById(id);
}
