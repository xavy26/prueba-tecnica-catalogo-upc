import { Role } from '../users/user.entity';

/** Claims del JWT. No lleva `exp`: el token no expira (requisito del PDF). */
export interface AuthPayload {
  sub: number;
  username: string;
  role: Role;
}

export const ROLES = ['admin', 'manager'] as const satisfies readonly Role[];

export const ROLES_KEY = 'roles';
