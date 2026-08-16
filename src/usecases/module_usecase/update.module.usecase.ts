import { UpdateModuleDTO } from "../../domain/dtos/module.dtos";
import { Module } from "../../domain/entities/Module";
import { ModuleGateway } from "../../domain/gateways/module.gateway";

export class UpdateModuleUseCase{

    private constructor(
        private readonly moduleGateway: ModuleGateway
    ){}

    public static create(moduleGateway: ModuleGateway){
        return new UpdateModuleUseCase(moduleGateway)
    }

    public async execute(dto: UpdateModuleDTO): Promise<Module>{

        const module  = await this.moduleGateway.findById(dto.moduleId)

        if(!module){
            throw new Error("module introuvable")
        }
        const updateData: any = {}

        

        if(dto.titre !==undefined){updateData.titre = dto.titre.trim()}
        if(dto.titreMg !==undefined){updateData.titreMg = dto.titreMg?.trim() ?? null}
        if(dto.description !==undefined){updateData.description = dto.description?.trim()}
        if(dto.descriptionMg !==undefined){updateData.descriptionMg = dto.descriptionMg?.trim() ?? null}
        if(dto.duree !==undefined){updateData.duree = dto.duree}
        if(dto.ordre ! ==undefined){updateData.ordre = dto.ordre}
        if(dto.estGratuit !==undefined){updateData.estGratuit = dto.estGratuit}
        if(dto.validationHumaine !==undefined){updateData.validationHumaine = dto.validationHumaine}
        if(dto.image !==undefined){updateData.image = dto.image}
        if(dto.prerequisIds !== undefined){updateData.prerequisIds = dto.prerequisIds}
       const updatemodule  = module.update(updateData)
       return await this.moduleGateway.update(updatemodule)
    }

    
}