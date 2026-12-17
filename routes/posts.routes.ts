import { Router } from "express";
import * as commentsController from "../controllers/comments.controller.ts";
import * as postsController from "../controllers/posts.controller.ts";
import { validateCreateComment } from "../middleware/validateComment.ts";
import { validateCreatePost, validatePatchPost } from "../middleware/validatePost.ts";

export const postsRouter = Router();

postsRouter.get("/", postsController.list);
postsRouter.get("/:id", postsController.getById);
postsRouter.post("/", validateCreatePost, postsController.create);
postsRouter.patch("/:id", validatePatchPost, postsController.patch);
postsRouter.delete("/:id", postsController.remove);

postsRouter.get("/:postId/comments", commentsController.listByPost);
postsRouter.post("/:postId/comments", validateCreateComment, commentsController.create);
