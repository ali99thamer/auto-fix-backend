import { app } from "./app";
import { prisma } from "./config/prisma";
import { hashPassword } from "./utils/hash";

const PORT = process.env.PORT || 3001;
app.listen(Number(PORT), "192.168.0.103", () => console.log(`Server running on port ${PORT}`));
