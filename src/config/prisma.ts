// prisma.client.ts
import { PrismaClient } from "../generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

const adapter = new PrismaMariaDb({
    host: process.env.DATABASE_HOST,       // localhost
    port: Number(process.env.DATABASE_PORT), // 3306
    user: process.env.DATABASE_USER,       // alithamer
    password: process.env.DATABASE_PASSWORD, // Ali1999%Ali1999
    database: process.env.DATABASE_NAME,   // autoFix
});

const prisma = new PrismaClient({ adapter });

export { prisma };