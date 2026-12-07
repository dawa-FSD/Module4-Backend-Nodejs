export class UserDto {
  id: number;
  email: string;
  roles: string[];

  constructor(user: { id: number; email: string; roles: string[] }) {
    this.id = user.id;
    this.email = user.email;
    this.roles = [...user.roles];
  }
}
