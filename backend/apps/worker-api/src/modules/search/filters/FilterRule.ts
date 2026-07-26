import { FilterOperator } from './FilterOperator';

/**
 * Metadata definition specifying rules for a filter field.
 */
export interface FilterRule {
  field: string;
  allowedOperators: (FilterOperator | string)[];
  validateType(value: any): boolean;
}

/**
 * Registry of all supported filter fields, allowed operators, and type checks.
 */
export const SUPPORTED_FILTER_RULES: FilterRule[] = [
  {
    field: 'platform',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.NOT_EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'university',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'college',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'department',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'branch',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'semester',
    allowedOperators: [
      FilterOperator.EQUAL,
      FilterOperator.GREATER_THAN_EQUAL,
      FilterOperator.LESS_THAN_EQUAL,
    ],
    validateType: (v) => typeof v === 'number' || !isNaN(Number(v)),
  },
  {
    field: 'subject',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'chapter',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'topic',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'contentType',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'difficulty',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'language',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'author',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'teacher',
    allowedOperators: [FilterOperator.EQUAL],
    validateType: (v) => typeof v === 'string',
  },
  {
    field: 'student',
    allowedOperators: [FilterOperator.EQUAL],
    validateType: (v) => typeof v === 'string',
  },
  {
    field: 'publisher',
    allowedOperators: [FilterOperator.EQUAL],
    validateType: (v) => typeof v === 'string',
  },
  {
    field: 'visibility',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'status',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'tags',
    allowedOperators: [FilterOperator.CONTAINS, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'createdDate',
    allowedOperators: [
      FilterOperator.EQUAL,
      FilterOperator.BETWEEN,
      FilterOperator.GREATER_THAN_EQUAL,
      FilterOperator.LESS_THAN_EQUAL,
    ],
    validateType: (v) =>
      typeof v === 'string' || typeof v === 'number' || (typeof v === 'object' && v !== null),
  },
  {
    field: 'updatedDate',
    allowedOperators: [
      FilterOperator.EQUAL,
      FilterOperator.BETWEEN,
      FilterOperator.GREATER_THAN_EQUAL,
      FilterOperator.LESS_THAN_EQUAL,
    ],
    validateType: (v) =>
      typeof v === 'string' || typeof v === 'number' || (typeof v === 'object' && v !== null),
  },
  {
    field: 'publishedDate',
    allowedOperators: [
      FilterOperator.EQUAL,
      FilterOperator.BETWEEN,
      FilterOperator.GREATER_THAN_EQUAL,
      FilterOperator.LESS_THAN_EQUAL,
    ],
    validateType: (v) =>
      typeof v === 'string' || typeof v === 'number' || (typeof v === 'object' && v !== null),
  },
  {
    field: 'rating',
    allowedOperators: [
      FilterOperator.EQUAL,
      FilterOperator.GREATER_THAN_EQUAL,
      FilterOperator.LESS_THAN_EQUAL,
    ],
    validateType: (v) => typeof v === 'number' || !isNaN(Number(v)),
  },
  {
    field: 'downloads',
    allowedOperators: [
      FilterOperator.EQUAL,
      FilterOperator.GREATER_THAN_EQUAL,
      FilterOperator.LESS_THAN_EQUAL,
    ],
    validateType: (v) => typeof v === 'number' || !isNaN(Number(v)),
  },
  {
    field: 'popularity',
    allowedOperators: [
      FilterOperator.EQUAL,
      FilterOperator.GREATER_THAN_EQUAL,
      FilterOperator.LESS_THAN_EQUAL,
    ],
    validateType: (v) => typeof v === 'number' || !isNaN(Number(v)),
  },
  {
    field: 'fileType',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },
  {
    field: 'contentSource',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.IN],
    validateType: (v) => typeof v === 'string' || Array.isArray(v),
  },

  // Future extensions placeholders
  {
    field: 'futureAiCategory',
    allowedOperators: [FilterOperator.EQUAL, FilterOperator.SEMANTIC],
    validateType: () => true,
  },
  { field: 'futureOcr', allowedOperators: [FilterOperator.CONTAINS], validateType: () => true },
  { field: 'futureVoice', allowedOperators: [FilterOperator.EQUAL], validateType: () => true },
  {
    field: 'futureVectorTags',
    allowedOperators: [FilterOperator.SEMANTIC],
    validateType: () => true,
  },
];
