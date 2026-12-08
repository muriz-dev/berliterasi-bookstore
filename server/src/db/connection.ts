import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { drizzle } from "drizzle-orm/bun-sqlite";
import env from "../config/env";
import { relations } from "./relations";

mkdirSync(dirname(env.DATABASE_PATH), { recursive: true });

const client = new Database(env.DATABASE_PATH, { create: true });
client.run("PRAGMA journal_mode = WAL;");
client.run("PRAGMA foreign_keys = ON;");

export const db = drizzle({ client, relations });
