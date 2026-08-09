// src/usecases/i18n/list.traductions.usecase.ts

import { I18N_VERSION, TRADUCTIONS_MG, type Locale } from "../../shared/traductions.js";

export interface ListTraductionsOutput {
  locale: Locale;
  version: string;
  traductions: Record<string, string>;
}

export class ListTraductionsUseCase {
  private constructor() {}

  public static create(): ListTraductionsUseCase {
    return new ListTraductionsUseCase();
  }

  public execute(localeParam?: string): ListTraductionsOutput {
    const locale: Locale = localeParam?.toUpperCase() === "MG" ? "MG" : "FR";
    return {
      locale,
      version: I18N_VERSION,
      traductions: locale === "MG" ? TRADUCTIONS_MG : {},
    };
  }
}
