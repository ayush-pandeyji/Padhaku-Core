/**
 * Holds historical search queries executed by a specific authenticated user.
 * 
 * TODO: Hook to KV or local cookie storage in Sprint 2.
 */
export class RecentSearchDTO {
  public query!: string;
  public searchedAt!: string;
}
