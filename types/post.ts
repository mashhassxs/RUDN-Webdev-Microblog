import type { UserAuthor } from "./user.ts";

export type Post = {
  id: number;
  title: string;
  body: string;
  author: UserAuthor;
  commentsCount: number;
  createdAt: string;
};
