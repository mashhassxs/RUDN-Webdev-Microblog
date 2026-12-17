import { DatabaseError } from "pg";
import { pool } from "../db/pool.ts";
import type { User } from "../types/user.ts";

type UserRow = {
  id: number;
  email: string;
  display_name: string;
  created_at: Date;
};

function toUser(row: UserRow): User {
  return {
    id: Number(row.id),
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at.toISOString(),
  };
}

const UNIQUE_VIOLATION = "23505";

export async function findAll(): Promise<User[]> {
  const result = await pool.query<UserRow>(
    `SELECT id, email, display_name, created_at
     FROM users
     ORDER BY id ASC`,
  );

  return result.rows.map(toUser);
}

export async function findById(id: number): Promise<User | null> {
  const result = await pool.query<UserRow>(
    `SELECT id, email, display_name, created_at
     FROM users
     WHERE id = $1`,
    [id],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return toUser(result.rows[0]);
}

export async function existsById(id: number): Promise<boolean> {
  const result = await pool.query<{ exists: boolean }>(
    `SELECT EXISTS(SELECT 1 FROM users WHERE id = $1) AS exists`,
    [id],
  );

  return result.rows[0].exists;
}

export async function insert(email: string, displayName: string): Promise<User | null> {
  try {
    const result = await pool.query<UserRow>(
      `INSERT INTO users (email, display_name)
       VALUES ($1, $2)
       RETURNING id, email, display_name, created_at`,
      [email, displayName],
    );

    return toUser(result.rows[0]);
  } catch (error) {
    if (error instanceof DatabaseError && error.code === UNIQUE_VIOLATION) {
      return null;
    }

    throw error;
  }
}

export async function update(
  id: number,
  fields: { email?: string; displayName?: string },
): Promise<User | null | "email-taken"> {
  const assignments: string[] = [];
  const values: Array<string | number> = [];

  if (fields.email !== undefined) {
    values.push(fields.email);
    assignments.push(`email = $${values.length}`);
  }

  if (fields.displayName !== undefined) {
    values.push(fields.displayName);
    assignments.push(`display_name = $${values.length}`);
  }

  values.push(id);

  try {
    const result = await pool.query<UserRow>(
      `UPDATE users
       SET ${assignments.join(", ")}
       WHERE id = $${values.length}
       RETURNING id, email, display_name, created_at`,
      values,
    );

    if (result.rows.length === 0) {
      return null;
    }

    return toUser(result.rows[0]);
  } catch (error) {
    if (error instanceof DatabaseError && error.code === UNIQUE_VIOLATION) {
      return "email-taken";
    }

    throw error;
  }
}

export async function deleteById(id: number): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM users
     WHERE id = $1`,
    [id],
  );

  return (result.rowCount ?? 0) > 0;
}
