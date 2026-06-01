import { ModuleGateway } from "../../domain/gateways/module.gateway";

export class DeleteModuleUseCase {

  private constructor(
    private readonly moduleGateway: ModuleGateway
  ) {}

  public static create(moduleGateway: ModuleGateway) {
    return new DeleteModuleUseCase(moduleGateway);
  }

  public async execute(id: string): Promise<void> {

    const module = await this.moduleGateway.findById(id);

    if (!module) {
      throw new Error("Module introuvable");
    }

   
    await this.moduleGateway.delete(id);
  }
}