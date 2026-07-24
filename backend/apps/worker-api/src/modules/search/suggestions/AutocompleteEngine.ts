import type { SuggestionItem } from './SuggestionTypes';
import type { SuggestionContext } from './SuggestionContext';
import type { SuggestionRepository } from './SuggestionRepository';

/**
 * Autocomplete engine completing search terms based on prefixes, entities, subjects, and teachers.
 */
export class AutocompleteEngine {
  constructor(private readonly repo: SuggestionRepository) {}

  /**
   * Generates autocomplete predictions matching prefix term, entity scopes, and academic variables.
   */
  public async getSuggestions(term: string, context: SuggestionContext): Promise<SuggestionItem[]> {
    if (!context.configuration.enableAutocomplete) {
      return [];
    }

    const suggestions: SuggestionItem[] = [];
    const normalizedTerm = term.toLowerCase().trim();

    // 1. Fetch matches from repository provider
    const raw = await this.repo.getRawSuggestions(term);
    for (const item of raw) {
      suggestions.push({
        text: item.text,
        type: 'autocomplete',
        score: item.score || 1.0,
        highlightedText: item.highlightedText || item.text,
      });
    }

    // 2. Local Entity Completion matches
    const entities = ['note', 'assignment', 'question', 'quiz', 'subject'];
    for (const ent of entities) {
      if (ent.startsWith(normalizedTerm)) {
        suggestions.push({
          text: ent,
          type: 'entity',
          score: 0.9,
          highlightedText: ent,
        });
      }
    }

    // 3. Subject suggestions matching context
    if (context.configuration.enableSubjectSuggestions && context.subject) {
      if (context.subject.toLowerCase().startsWith(normalizedTerm)) {
        suggestions.push({
          text: context.subject,
          type: 'subject',
          score: 0.8,
        });
      }
    }

    // 4. Academic branch completion matches
    if (context.branch && context.branch.toLowerCase().startsWith(normalizedTerm)) {
      suggestions.push({
        text: context.branch,
        type: 'autocomplete',
        score: 0.75,
        payload: { branch: context.branch },
      });
    }

    // Future fuzzy matching placeholder hook
    // Future AI completion placeholder hook

    return suggestions;
  }
}
