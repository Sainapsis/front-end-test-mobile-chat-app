import type { User } from "./user";

export interface UsersRepository {
  getUsers(): Promise<User[]>;
  getUserById(id: string): Promise<User | null>;
  login(id: string): Promise<User | null>;
}
