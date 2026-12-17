import express from "express";
import type { NextFunction, Request, Response } from "express";
import { commentsRouter } from "./routes/comments.routes.ts";
import { postsRouter } from "./routes/posts.routes.ts";
import { usersRouter } from "./routes/users.routes.ts";

const app = express();

app.use(express.json());
app.use("/users", usersRouter);
app.use("/posts", postsRouter);
app.use("/comments", commentsRouter);

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: `Такого пути нет: ${req.method} ${req.path}` });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Что-то сломалось на сервере" });
});

const port = Number(process.env.PORT) || 3001;

app.listen(port, () => {
  console.log(`Сервер запущен: http://localhost:${port}`);
});
