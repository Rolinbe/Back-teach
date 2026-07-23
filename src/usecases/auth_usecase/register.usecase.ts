import { User } from "../../domain/entities/User.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import type { HashGateway } from "../../domain/gateways/hash.gateway.js";

import type {  RegisterInputDTO, RegisterOutputDTO } from "../../domain/dtos/auth.dtos.js";


export class RegisterUseCase {

  private constructor(
    private readonly usergateway: UserGateway,
    private readonly hashgateway: HashGateway
  ) {}

  public static create(
    usergateway: UserGateway,
    hashgateway: HashGateway
  ) {
    return new RegisterUseCase(usergateway, hashgateway);
  }

  public async execute(
    dto: RegisterInputDTO
  ): Promise<RegisterOutputDTO> {

    const userexiste =
      await this.usergateway.findByEmail(dto.email);

  if (userexiste) {
  throw new Error("Email already exists");
}

    const hash_password =
      await this.hashgateway.hash(dto.password);

    const user = User.create({
      nom: dto.nom,
      prenom: dto.prenom,
      volet: dto.volet,
      dateNaissance: dto.dateNaissance ? new Date(dto.dateNaissance): null,
      cin: dto.cin ?? null,
      adresse: dto.adresse,
      email: dto.email.toLowerCase(),
      pseudo: dto.pseudo ?? null,
      telephone: dto.telephone ?? null,
      password: hash_password
    });

    await this.usergateway.save(user);

    return {
      id: user.id,
      nom: user.nom,
      prenom: user.prenom,
      volet: user.volet,
      dateNaissance: user.dateNaissance?.toISOString() ?? null,
      cin: user.cin ?? null,
      adresse: user.adresse!,
      email: user.email.toLowerCase(),
      pseudo: user.pseudo ?? null,
      telephone: user.telephone ?? null
    };
  }
}