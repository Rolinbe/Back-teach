import { Support } from "../../domain/entities/Support";
import { SupportGateway, SupportQueryFilters } from "../../domain/gateways/support.gateway";
import { AccessLevel, PaginatedResult, SupportStatus, TypeSupport } from "../../shared/constant";


export class ListSupportUsecase{
    private constructor(private readonly supportGateway: SupportGateway){}

public static create(dto: SupportGateway){
    return new ListSupportUsecase(dto)
}

 public async execute(
    filters: SupportQueryFilters
): Promise<PaginatedResult<Support>> {

    const safeFilters: SupportQueryFilters = {
        page: filters.page ? Number(filters.page) : 1,
        limit: filters.limit ? Number(filters.limit) : 12,

        ...(filters.search ? { search: filters.search } : {}),

        ...(filters.type ? { type: filters.type as TypeSupport } : {}),
        ...(filters.status ? { status: filters.status as SupportStatus } : {}),
        ...(filters.accessLevel ? { accessLevel: filters.accessLevel as AccessLevel } : {}),

        ...(filters.sortBy ? { sortBy: filters.sortBy } : {}),
        ...(filters.sortOrder ? { sortOrder: filters.sortOrder } : {})
    };

    return await this.supportGateway.findAll(safeFilters);
}




}