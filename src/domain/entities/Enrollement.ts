import crypto from "crypto";
import { EnrollmentStatus } from "../../shared/constant";


export interface EnrollmentProps {
  id: string;
  userId: string;
  formationId: string;

  status: EnrollmentStatus;
  progress: number;

  startedAt: Date;
  completedAt?: Date | null;
  lastAccessAt?: Date | null;

  createdAt: Date;
  updatedAt: Date;
}

export class Enrollment {
  private constructor(private readonly props: EnrollmentProps) {}

  static create(input: Omit<EnrollmentProps, "id" | "createdAt" | "updatedAt" | "status" | "progress" | "startedAt">) {
    return new Enrollment({
      ...input,
      id: crypto.randomUUID(),
      status: ' ACTIVE',
      progress: 0,
      startedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static reconstitute(props: EnrollmentProps) {
    return new Enrollment(props);
  }
}