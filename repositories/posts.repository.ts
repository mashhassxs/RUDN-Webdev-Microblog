import { pool } from "../db/pool.ts";
import type { Post } from "../types/post.ts";

type PostRow = {
  id: number;
  title: string;
  body: string;
  created_at: Date;
  author_id: number;
  author_display_name: string;
  comments_count: string | number;
};

export type PostSort = "new" | "old" | "title";

export type PostListQuery = {
  authorId?: number;
  q?: string;
  sort: PostSort;
  limit: number;
  page: number;
};

function toPost(row: PostRow): Post {
  return {
    id: Number(row.id),
    title: row.title,
    body: row.body,
    author: {
      id: Number(row.author_id),
      displayName: row.author_display_name,
    },
    commentsCount: Number(row.comments_count),
    createdAt: row.created_at.toISOString(),
  };
}

const POST_SELECT = `
  SELECT
    p.id,
    p.title,
    p.body,
    p.created_at,
    u.id AS author_id,
    u.display_name AS author_display_name,
    COUNT(c.id)::int AS comments_count
  FROM posts p
  JOIN users u ON u.id = p.author_id
  LEFT JOIN comments c ON c.post_id = p.id
`;

const ORDER_BY: Record<PostSort, string> = {
  new: "p.created_at DESC, p.id DESC",
  old: "p.created_at ASC, p.id ASC",
  title: "p.title ASC, p.id ASC",
};

export async function findMany(query: PostListQuery): Promise<Post[]> {
  const conditions: string[] = [];
  const values: Array<string | number> = [];

  if (query.authorId !== undefined) {
    values.push(query.authorId);
    conditions.push(`p.author_id = $${values.length}`);
  }

  if (query.q !== undefined) {
    values.push(query.q);
    conditions.push(`POSITION(LOWER($${values.length}) IN LOWER(p.title)) > 0`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderBy = ORDER_BY[query.sort];
  const offset = (query.page - 1) * query.limit;

  values.push(query.limit);
  const limitPlaceholder = `$${values.length}`;
  values.push(offset);
  const offsetPlaceholder = `$${values.length}`;

  const result = await pool.query<PostRow>(
    `${POST_SELECT}
     ${where}
     GROUP BY p.id, u.id
     ORDER BY ${orderBy}
     LIMIT ${limitPlaceholder}
     OFFSET ${offsetPlaceholder}`,
    values,
  );

  return result.rows.map(toPost);
}

export async function findById(id: number): Promise<Post | null> {
  const result = await pool.query<PostRow>(
    `${POST_SELECT}
     WHERE p.id = $1
     GROUP BY p.id, u.id`,
    [id],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return toPost(result.rows[0]);
}

export async function existsById(id: number): Promise<boolean> {
  const result = await pool.query<{ exists: boolean }>(
    `SELECT EXISTS(SELECT 1 FROM posts WHERE id = $1) AS exists`,
    [id],
  );

  return result.rows[0].exists;
}

export async function insert(title: string, body: string, authorId: number): Promise<Post> {
  const result = await pool.query<{ id: number }>(
    `INSERT INTO posts (title, body, author_id)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [title, body, authorId],
  );

  const post = await findById(Number(result.rows[0].id));

  if (post === null) {
    throw new Error("Пост не найден сразу после создания");
  }

  return post;
}

export async function update(
  id: number,
  fields: { title?: string; body?: string },
): Promise<Post | null> {
  const assignments: string[] = [];
  const values: Array<string | number> = [];

  if (fields.title !== undefined) {
    values.push(fields.title);
    assignments.push(`title = $${values.length}`);
  }

  if (fields.body !== undefined) {
    values.push(fields.body);
    assignments.push(`body = $${values.length}`);
  }

  values.push(id);

  const result = await pool.query<{ id: number }>(
    `UPDATE posts
     SET ${assignments.join(", ")}
     WHERE id = $${values.length}
     RETURNING id`,
    values,
  );

  if (result.rows.length === 0) {
    return null;
  }

  return findById(id);
}

export async function deleteById(id: number): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM posts
     WHERE id = $1`,
    [id],
  );

  return (result.rowCount ?? 0) > 0;
}
