export interface JwtPayload {
  sub: number;
  email: string;
  roles: string[];
}

export interface RefreshPayload {
  sub: number;
}
