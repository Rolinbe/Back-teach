import { User } from "../../domain/entities/UserEntity.js";
import { UserResponseDTO } from "../../domain/dto/User_dtos.js";

export class UserMapper {
  static toResponse(user: User): UserResponseDTO {
    return {
      id: user.id,
      email: user.email,
      firstname: user.firstname,
      lastname: user.lastname,
      fullName: user.fullName,
      role: user.role,
    };
  }
}