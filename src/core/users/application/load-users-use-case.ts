import type { UsersRepository } from '../domain/users-repository';
import type { User } from '../domain/user';

export async function loadUsers(repository: UsersRepository): Promise<User[]> {
  const items = await repository.getUsers();
  return items;
}