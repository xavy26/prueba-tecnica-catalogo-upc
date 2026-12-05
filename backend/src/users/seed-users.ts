import { Role } from './user.entity';

export const SEED_USERS: { username: string; password: string; role: Role }[] =
  [
    { username: 'admin@prueba.local', password: 'Admin123!', role: 'admin' },
    {
      username: 'manager@prueba.local',
      password: 'Manager123!',
      role: 'manager',
    },
  ];
