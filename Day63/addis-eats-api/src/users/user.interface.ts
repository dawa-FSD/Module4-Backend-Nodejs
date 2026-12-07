export interface User {
  id: number;
  email: string;
  passwordHash: string;
  roles: string[];
  refreshHash: string | null;
}

export interface CreateUserInput {
  email: string;
  passwordHash: string;
}
