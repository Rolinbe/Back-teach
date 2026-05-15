import type { SignOptions } from "jsonwebtoken";

interface JwtPayload {
  userId: string;
  email: string;
}

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "access_secret";
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "refresh_secret";

export class JWTService {
  generateAccessToken(payload: JwtPayload): string {
    
    
    return Jwt.sign(payload, ACCESS_SECRET, {
      expiresIn: "15m",
    } as SignOptions);
  }

  generateRefreshToken(payload: JwtPayload): string {
    return jwt.sign(payload, REFRESH_SECRET, {
      expiresIn: "7d",
    } as SignOptions);
  }

  verifyAccessToken(token: string): JwtPayload {
    return jwt.verify(token, ACCESS_SECRET) as JwtPayload;
  }

  verifyRefreshToken(token: string): JwtPayload {
    return jwt.verify(token, REFRESH_SECRET) as JwtPayload;
  }
}