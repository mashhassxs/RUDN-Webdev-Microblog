import { Router } from "express";
import * as usersController from "../controllers/users.controller.ts";
import { validateCreateUser, validatePatchUser } from "../middleware/validateUser.ts";

export const usersRouter = Router();

usersRouter.get("/", usersController.list);
usersRouter.get("/:id", usersController.getById);
usersRouter.post("/", validateCreateUser, usersController.create);
usersRouter.patch("/:id", validatePatchUser, usersController.patch);
usersRouter.delete("/:id", usersController.remove);
