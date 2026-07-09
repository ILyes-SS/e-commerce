import { PrismaClient } from "@/app/generated/prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

function getSslConfig() {
  if (process.env.NODE_ENV !== "production") return undefined;
  // Verify the database server's certificate in production to prevent MITM.
  // Provide a custom CA via DATABASE_CA_CERT (PEM) when the server uses one
  // that is not in the system trust store (e.g. some managed Postgres setups).
  const ca = process.env.DATABASE_CA_CERT;
  return ca ? { rejectUnauthorized: true, ca } : { rejectUnauthorized: true };
}

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  const pool = new Pool({
    connectionString,
    ssl: getSslConfig(),
  });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
