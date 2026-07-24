import { FilterBuilder } from './FilterBuilder';
import { FilterValidator } from './FilterValidator';

/**
 * Factory class for generating search filter building and validation helpers.
 */
export class FilterFactory {
  public static createBuilder(): FilterBuilder {
    return new FilterBuilder();
  }

  public static createValidator(): FilterValidator {
    return new FilterValidator();
  }
}
