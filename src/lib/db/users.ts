import type { UsersRepository } from "@/src/core/users/domain/users-repository";
import { loadUsers } from "@/src/core/users/application/load-users-use-case";
import { loginUser } from "@/src/core/users/application/login-use-case";
import { createDbUsersRepository } from "@/src/core/users/infrastructure/users-repository";
import { db } from "@/src/config/database/db";

const repository: UsersRepository = createDbUsersRepository(db);

export const usersImplementation: UsersRepository = {
  getUsers: () => loadUsers(repository),
  getUserById: (id: string) => repository.getUserById(id),
  login: (id: string) => loginUser(repository, id),
};
