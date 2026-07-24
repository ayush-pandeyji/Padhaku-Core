# 🎛️ Enterprise Search Filter Engine

The Filter Engine compiles user search filter selections into validated, normalized filter specification objects that the `SearchRepository` executes on search providers. It contains no database dependencies, SQL logic, or direct network requests.

---

## Filter Architecture

```
                    Search Controller
                            │
                            ▼
                    Search Service
                            │ (Passes raw filters)
                            ▼
                     Filter Engine
           ┌────────────────┼────────────────┐
           ▼                ▼                ▼
     FilterContext     FilterBuilder   FilterValidator
           │                │                │
           └────────────────┼────────────────┘
                            ▼
                [Validated Filter Record]
```

---

## Filter Lifecycle

1. **Receive Raw Filters**: The `FilterEngine` is invoked by the `SearchService` carrying raw `ISearchFilters`.
2. **Build Specification**: `FilterBuilder` maps user filters onto accepted target fields (e.g. `contentType`, `platform`) and assigns relational operators.
3. **Normalize Values**: Trims whitespaces, normalizes arrays/booleans, and parses numerical characters.
4. **Enforce Configuration Rules**: Removes filter fields disabled by system flags.
5. **Validate Criteria**: `FilterValidator` checks the schema for type-safety, allowed operators, duplicate clauses, and limits payload size.
6. **Output Record**: Builds a validated record object passed down to search providers.

---

## Operator System

The Filter Engine supports the following comparison operators defined in `FilterOperator`:

* `eq` (Equal)
* `neq` (Not Equal)
* `gt` / `gte` (Greater Than / Equal)
* `lt` / `lte` (Less Than / Equal)
* `contains` (Substring match)
* `startsWith` / `endsWith` (Prefix/suffix match)
* `between` (Numerical/date ranges)
* `in` / `notin` (Array inclusions/exclusions)
* `exists` / `notexists` (Null check operators)

---

## Configuration Guide

Filter fields can be toggled on/off dynamically using environment variables prefixing `SEARCH_FILTER_`:

* `ENABLE_LANGUAGE_FILTER` (Default: `true`)
* `ENABLE_TAG_FILTER` (Default: `true`)
* `ENABLE_AUTHOR_FILTER` (Default: `true`)
* `ENABLE_BRANCH_FILTER` (Default: `true`)
* `ENABLE_SUBJECT_FILTER` (Default: `true`)

If a field is disabled (e.g. `ENABLE_LANGUAGE_FILTER=false`), any search requests attempting to filter by `language` will fail validation.

---

## Future Extensions

The following filter hooks are prepared as placeholders within the engine:

* **Semantic Filters**: Vector tag distance thresholding.
* **AI Categorization**: Intent mapping filters.
* **OCR Filters**: Document image layout filters.
* **Voice Filters**: Phonic transcription filters.
