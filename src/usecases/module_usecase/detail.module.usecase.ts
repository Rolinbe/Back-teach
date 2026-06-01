import { Module } from "../../domain/entities/Module";
import { ModuleGateway } from "../../domain/gateways/module.gateway";

export class GetDetailModuleUseCase {

  private constructor(
    private readonly moduleGateway: ModuleGateway
  ) {}

  public static create(moduleGateway: ModuleGateway) {
    return new GetDetailModuleUseCase(moduleGateway);
  }

  public async execute(id: string): Promise<Module> {

    const module = await this.moduleGateway.findById(id);

    if (!module) {
      throw new Error("Module introuvable");
    }

    return module;
  }
}