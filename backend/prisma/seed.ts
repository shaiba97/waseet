import { config } from 'dotenv';
import { resolve } from 'path';
config({ path: resolve(__dirname, '..', '.env') });

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaNeon } from '@prisma/adapter-neon';

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = 'admin@waseet.com';
  const password = await bcrypt.hash('admin123', 12);

  const user = await prisma.user.upsert({
    where: { email },
    create: { email, password, fullName: 'Admin', role: 'admin' },
    update: { password, fullName: 'Admin', role: 'admin' },
  });

  console.log(`Admin account ready: ${user.email} (role: ${user.role})`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
