import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { env } from "./env.js";

const pgPool = new Pool({
  connectionString: env.databaseUrl
});

const prismaAdapter = new PrismaPg(pgPool);

export const prisma = new PrismaClient({
  adapter: prismaAdapter
});
