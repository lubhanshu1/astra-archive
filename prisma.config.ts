import { defineConfig } from '@prisma/config';
import dotenv from 'dotenv';

dotenv.config();

const databaseUrl =
    process.env.DIRECT_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    'postgresql://placeholder:placeholder@localhost:5432/astra_archive?schema=public';

export default defineConfig({
    schema: './prisma/schema.prisma',
    datasource: {
        url: databaseUrl,
    },
});
