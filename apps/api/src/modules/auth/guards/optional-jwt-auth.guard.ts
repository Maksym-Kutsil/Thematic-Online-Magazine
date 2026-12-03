import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { JwtPayload } from '../interfaces/jwt-payload.interface.js';

/**
 * Like JwtAuthGuard, but never rejects: a missing or invalid token just
 * means the request proceeds anonymously (request.user stays undefined).
 */
@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { user?: JwtPayload }>();
    const header = request.headers.authorization;
    if (header?.startsWith('Bearer ')) {
      try {
        request.user = this.jwtService.verify<JwtPayload>(header.slice('Bearer '.length));
      } catch {
        // invalid or expired token: treat the request as anonymous
      }
    }
    return true;
  }
}
