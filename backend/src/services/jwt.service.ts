import jwt, { SignOptions, JwtPayload } from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export interface AccessTokenPayload {
  sub: string;
  username: string;
  email: string;
  sessionId: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  sessionId: string;
  type: 'refresh';
  iat?: number;
  exp?: number;
}

export class JwtService {
  private getSecret(key: string): string {
    const value = process.env[key];
    if (!value) {
      throw new Error(`Missing environment variable: ${key}`);
    }
    return value;
  }

  private getExpiry(key: string): SignOptions['expiresIn'] {
    const value = process.env[key];
    if (!value) {
      throw new Error(`Missing environment variable: ${key}`);
    }
    return value as SignOptions['expiresIn'];
  }

  signAccessToken(payload: Omit<AccessTokenPayload, 'type'>): string {
    return jwt.sign(
      { ...payload, type: 'access' },
      this.getSecret('JWT_ACCESS_SECRET'),
      {
        expiresIn: this.getExpiry('JWT_ACCESS_EXPIRES_IN'),
      },
    );
  }

  signRefreshToken(payload: Omit<RefreshTokenPayload, 'type' | 'iat' | 'exp'>): string {
    return jwt.sign(
      { ...payload, type: 'refresh' },
      this.getSecret('JWT_REFRESH_SECRET'),
      {
        expiresIn: this.getExpiry('JWT_REFRESH_EXPIRES_IN'),
      },
    );
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    return jwt.verify(token, this.getSecret('JWT_ACCESS_SECRET')) as AccessTokenPayload;
  }

  verifyRefreshToken(token: string): RefreshTokenPayload {
    return jwt.verify(token, this.getSecret('JWT_REFRESH_SECRET')) as RefreshTokenPayload;
  }

  decode<T = JwtPayload>(token: string): T | null {
    return jwt.decode(token) as T | null;
  }
}