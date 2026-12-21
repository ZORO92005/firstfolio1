import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { PrismaClient, UserRole, UserStatus } from '@prisma/client';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const emailRaw = process.env.INITIAL_ADMIN_EMAIL || (await rl.question('Admin email: '));
    const nameRaw = process.env.INITIAL_ADMIN_NAME || (await rl.question('Admin full name: '));
    const passwordRaw =
      process.env.INITIAL_ADMIN_PASSWORD || (await rl.question('Admin password (min 12 chars): '));

    const email = emailRaw.trim().toLowerCase();
    const name = nameRaw.trim();
    const password = passwordRaw;

    if (!email || !email.includes('@')) {
      throw new Error('A valid admin email is required.');
    }
    if (name.length < 2) {
      throw new Error('Admin name must be at least 2 characters.');
    }
    if (password.length < 12) {
      throw new Error('Admin password must be at least 12 characters long.');
    }

    const passwordHash = hashPassword(password);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      const updated = await prisma.user.update({
        where: { id: existing.id },
        data: {
          name,
          passwordHash,
          role: UserRole.SUPER_ADMIN,
          status: UserStatus.ACTIVE,
          emailVerified: true,
        },
      });
      await prisma.admin.upsert({
        where: { userId: updated.id },
        update: { isSuperAdmin: true, permissions: ['*'] },
        create: { userId: updated.id, title: 'Founder / Super Admin', isSuperAdmin: true, permissions: ['*'] },
      });
      console.log(`Updated existing account ${email} as SUPER_ADMIN.`);
    } else {
      const created = await prisma.user.create({
        data: {
          email,
          name,
          passwordHash,
          role: UserRole.SUPER_ADMIN,
          status: UserStatus.ACTIVE,
          emailVerified: true,
          adminProfile: {
            create: {
              title: 'Founder / Super Admin',
              isSuperAdmin: true,
              permissions: ['*'],
            },
          },
        },
      });
      console.log(`Created SUPER_ADMIN account ${created.email} (id: ${created.id}).`);
    }

    await prisma.auditLog.create({
      data: {
        actorEmail: email,
        actorRole: 'CLI_BOOTSTRAP',
        action: 'ADMIN_BOOTSTRAP',
        entityType: 'User',
        metadata: { email },
      },
    });
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Admin creation failed:', err.message);
  process.exit(1);
});
