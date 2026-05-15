import argon2 from 'argon2'

export class PasswordService {
  private readonly saltRounds = 12;

  async hash(password: string): Promise<string> {
    return argon2.hash(password);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return argon2.verify(password, hash);
  }
}