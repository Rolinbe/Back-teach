import { Module } from "../../domain/entities/Module";
import { ModuleGateway, ModuleQueryFilters } from "../../domain/gateways/module.gateway";
import { PaginatedResult } from "../../shared/constant";

export class ListModuleUseCase {
    private constructor(
        private readonly moduleGateway: ModuleGateway
    ){}


    public static create(moduleGateway: ModuleGateway){
        return new ListModuleUseCase(moduleGateway)
    }

    public async execute(
        filters: ModuleQueryFilters

    ): Promise<PaginatedResult<Module>> {

        const safefilters: ModuleQueryFilters = {
             page: filters.page ? Number(filters.page) : 1,
        limit: filters.limit ? Number(filters.limit) : 12,

        ...(filters.search ? { search: filters.search } : {})

        }

        return await this.moduleGateway.findAll(safefilters)

    }
}