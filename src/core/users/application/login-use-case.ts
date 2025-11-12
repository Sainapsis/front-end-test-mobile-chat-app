import type { UsersRepository } from '../domain/users-repository';
import type { User } from '../domain/user';

export async function loginUser(
  repository: UsersRepository,
  userId: string
): Promise<User | null> {
  if (!userId) return null;
  const user = await repository.getUserById(userId);
  return user ?? null;
}