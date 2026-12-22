import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  UnauthorizedException
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { POLICY_KEY } from "./check-policy.decorator.js";

@Injectable()
export class PolicyGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const policy = this.reflector.getAllAndOverride<string>(POLICY_KEY, [
      context.getHandler(),
      context.getClass()
    ]);

    if (!policy) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) throw new UnauthorizedException();
    const permissions: string[] = user.permissions ?? [];

    if (user.role === "admin" || permissions.includes(policy)) return true;
    throw new ForbiddenException("You do not have permission to upload images");
  }
}
