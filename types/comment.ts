import type { UserAuthor } from "./user.ts";

export type Comment = {
  id: number;
  postId: number;
  body: string;
  author: UserAuthor;
  createdAt: string;
};
