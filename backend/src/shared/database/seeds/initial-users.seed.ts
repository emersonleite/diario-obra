import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../../../modules/auth/entities/user.entity';
import { AppDataSource } from '../data-source';

interface SeedUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

const INITIAL_USERS: SeedUser[] = [
  {
    name: 'Engenheiro Coordenador',
    email: 'admin@diarioobra.local',
    password: 'Admin123!',
    role: UserRole.ADMIN,
  },
  {
    name: 'Mestre de Obra',
    email: 'mestre@diarioobra.local',
    password: 'Mestre123!',
    role: UserRole.FIELD_USER,
  },
];

async function runSeed(): Promise<void> {
  await AppDataSource.initialize();

  try {
    const repository = AppDataSource.getRepository(User);

    for (const item of INITIAL_USERS) {
      const existing = await repository.findOne({
        where: { email: item.email },
      });

      if (existing) {
        console.log(`[seed] Usuário já existe: ${item.email} (${item.role})`);
        continue;
      }

      const passwordHash = await bcrypt.hash(item.password, 10);
      const user = repository.create({
        name: item.name,
        email: item.email,
        passwordHash,
        role: item.role,
      });

      await repository.save(user);
      console.log(`[seed] Usuário criado: ${item.email} (${item.role})`);
    }
  } finally {
    await AppDataSource.destroy();
  }
}

void runSeed();
