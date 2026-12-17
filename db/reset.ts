import { readFileSync } from "node:fs";
import { Client } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("Переменная DATABASE_URL не задана");
  process.exit(1);
}

const schema = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
const seed = readFileSync(new URL("./seed.sql", import.meta.url), "utf8");

const client = new Client({ connectionString });

await client.connect();
await client.query(schema);
await client.query(seed);
await client.end();

console.log("База пересоздана");
