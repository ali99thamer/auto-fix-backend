import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
    schema: "prisma/schema.prisma", // يفضل دائماً تحديد مسار السكيما
    datasource: {
        // استخدم process.env لضمان قراءة القيمة من ملف .env الخاص بك
        url: process.env.DATABASE_URL,
    },
});