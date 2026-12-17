import { Router } from "express";
import * as commentsController from "../controllers/comments.controller.ts";
import { validatePatchComment } from "../middleware/validateComment.ts";

export const commentsRouter = Router();

commentsRouter.patch("/:id", validatePatchComment, commentsController.patch);
commentsRouter.delete("/:id", commentsController.remove);
