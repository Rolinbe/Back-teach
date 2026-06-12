import { PaginatedResult } from "../../shared/constant.js";
import type { Cours } from "../entities/Cours.js";
import { CoursQueryFilters } from "../dtos/cours.dtos.js";




export interface CoursGateway {
  findAll(filters: CoursQueryFilters): Promise<PaginatedResult<Cours>>;
  findById(id: string): Promise<Cours | null>;
  findByModuleId(moduleId: string): Promise<Cours[]>;
  findByIdAndModule(id: string, moduleId: string): Promise<Cours | null>;
  findFirstCoursByModule(moduleId: string): Promise<Cours | null>;
  findPreviousCours(moduleId: string, currentOrdre: number): Promise<Cours | null>;
  save(cours: Cours): Promise<Cours>;
  update(cours: Cours): Promise<Cours>;
  delete(id: string): Promise<void>;
  incrementerVue(coursId: string): Promise<void>;
  updateDebloque(coursId: string, estDebloque: boolean): Promise<void>;
  
}