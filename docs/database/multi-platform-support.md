# Multi-Platform Support — Padhaku-Core Database

This document details how the database layer supports multiple platforms within the Padhaku Education Ecosystem, outlining data isolation, multi-tenancy, and shared database models.

---

## Architectural Context

The Padhaku Education Ecosystem serves distinct target audiences via dedicated frontends:
1. **Padhaku Portal**: Higher education (college/university students).
2. **Padhaku Juniors**: K-12 education.
3. **Competitive Exams**: JEE, NEET, GATE, UPSC preparations (future).
4. **Government Exams**: SSC, Banking, Railways preparation (future).

---

## Tenant Isolation Strategies

We evaluate three architectural approaches for database multi-tenancy:

| Isolation Strategy | Description | Pros | Cons |
|--------------------|-------------|------|------|
| **Database-Per-Tenant** | Each product has a separate D1 database instance. | absolute isolation, independent migrations, distinct backups | High configuration overhead, difficult cross-product analytics |
| **Schema-Per-Tenant** | Shared database, separate table structures (not natively supported in SQLite). | - | N/A (SQLite/D1 doesn't support schema namespaces) |
| **Shared-Database (Discriminator)** | Shared D1 tables; rows isolated using a `product_id` discriminator column. | Low cost, simple cross-product operations, unified migrations | Data leakage risks, larger indexes, noisy neighbor queries |

---

## Canonical Database Design

Padhaku-Core adopts the **Shared-Database with Product Discriminator** model as its primary database pattern, with support for progressive database isolation as products scale.

### 1. Unified Shared Tables
Generic entities that remain consistent across all educational products use a shared table structure:

- **Users**: A user account is unified. A student can have subscriptions for both *Juniors* and *Competitive Exams* under the same credentials.
- **Product Scope**: A discriminator column (`product_id`) scoping entries to specific platforms:
  ```yaml
  Table: content_items
  - id (UUID)
  - product_id (Enum: PORTAL, JUNIORS, COMPETITIVE, GOVT)
  - title (Text)
  - status (Text)
  ```

### 2. Platform-Specific Tables
When database schemas diverge significantly, separate tables are created to avoid bloated rows and nullable columns:

- `portal_course_structures`: Subject, chapter, topic maps for university curricula.
- `juniors_grade_maps`: K-12 grade mappings and educational boards (CBSE, ICSE, state boards).

### 3. Progressive Isolation Pathway
If a product's size degrades performance for others (noisy neighbors), D1 makes it easy to split data:
1. Export rows matching a specific `product_id` to SQL files.
2. Initialize a new D1 database instance for the target product.
3. Import the schema and filtered records into the new D1 instance.
4. Update the environment bindings in the specific Worker's `wrangler.toml` to point to the new D1 database.

---

## Related Documents

- [Database Blueprint (README)](./README.md)
- [Database Domain Architecture](./domains.md)
- [Entity Overview](./entity-overview.md)
- [Database Naming Conventions](./naming-conventions.md)
- [Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md)
- [Future Expansion](./future-expansion.md)

## References

- [Cloudflare D1 Platform Isolation](https://developers.cloudflare.com/d1/)
- [Wrangler Configuration Reference](https://developers.cloudflare.com/workers/wrangler/configuration/)

