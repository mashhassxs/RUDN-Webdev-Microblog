import { pool } from "../db/pool.ts";
import type { Comment } from "../types/comment.ts";

type CommentRow = {
  id: number;
  post_id: number;
  body: string;
  created_at: Date;
  author_id: number;
  author_display_name: string;
};

function toComment(row: CommentRow): Comment {
  return {
    id: Number(row.id),
    postId: Number(row.post_id),
    body: row.body,
    author: {
      id: Number(row.author_id),
      displayName: row.author_display_name,
    },
    createdAt: row.created_at.toISOString(),
  };
}

const COMMENT_SELECT = `
  SELECT
    c.id,
    c.post_id,
    c.body,
    c.created_at,
    u.id AS author_id,
    u.display_name AS author_display_name
  FROM comments c
  JOIN users u ON u.id = c.author_id
`;

export async function findByPostId(postId: number): Promise<Comment[]> {
  const result = await pool.query<CommentRow>(
    `${COMMENT_SELECT}
     WHERE c.post_id = $1
     ORDER BY c.created_at ASC, c.id ASC`,
    [postId],
  );

  return result.rows.map(toComment);
}

export async function findById(id: number): Promise<Comment | null> {
  const result = await pool.query<CommentRow>(
    `${COMMENT_SELECT}
     WHERE c.id = $1`,
    [id],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return toComment(result.rows[0]);
}

export async function insert(postId: number, body: string, authorId: number): Promise<Comment> {
  const result = await pool.query<CommentRow>(
    `INSERT INTO comments (post_id, author_id, body)
     VALUES ($1, $2, $3)
     RETURNING id, post_id, body, created_at, author_id`,
    [postId, authorId, body],
  );

  const comment = await findById(Number(result.rows[0].id));

  if (comment === null) {
    throw new Error("Комментарий не найден сразу после создания");
  }

  return comment;
}

export async function updateBody(id: number, body: string): Promise<Comment | null> {
  const result = await pool.query<{ id: number }>(
    `UPDATE comments
     SET body = $1
     WHERE id = $2
     RETURNING id`,
    [body, id],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return findById(id);
}

export async function deleteById(id: number): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM comments
     WHERE id = $1`,
    [id],
  );

  return (result.rowCount ?? 0) > 0;
}
