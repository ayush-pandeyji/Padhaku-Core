# User Profile Schema Specification

This schema defines the structure for user identity, system roles, academic enrollments, active statuses, and account preferences in the Padhaku Ecosystem.

---

## 1. Overview
The User schema models profile data. It standardizes fields for students, teachers, and admins, ensuring consistent authorization handling.

## 2. Purpose
To serve as the canonical profile contract, manage access control (roles), and link users to their respective platforms and schools/universities.

## 3. Scope
Governs all user registries on Padhaku Portal, Padhaku Juniors, and Mobile applications.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit and versioning header. |
| `email` | String | Email regex validation | **Yes** | Primary login and communication identifier. |
| `first_name` | String | 2 to 50 characters | **Yes** | User's first name. |
| `last_name` | String | 2 to 50 characters | **Yes** | User's last name or surname. |
| `avatar_url` | String | URL format (or null) | **Yes** | Link to the user profile photo. |
| `role` | String | Enum: `STUDENT`, `TEACHER`, `ADMIN` | **Yes** | System permission role. |
| `academic_details`| Object | Platform details (see below) | **Yes** | User's class, college, or board information. |
| `account_status` | String | Enum: `ACTIVE`, `SUSPENDED` | **Yes** | Account state. |
| `preferences` | Object | User preferences (see below) | **Yes** | Communication and system settings. |

### `academic_details` Block
*   `institution_id` (String, **Req**): University ID (e.g. `vtu`) or School Board ID (e.g. `cbse`).
*   `branch_or_class` (String, **Req**): Major (e.g. `CSE`) or grade standard (e.g. `Class 10`).
*   `semester_or_section` (String, Opt): College semester number or school class section.

### `preferences` Block
*   `theme` (String, **Req**): Visual preferences (e.g., `DARK`, `LIGHT`, `SYSTEM`).
*   `notifications_enabled` (Boolean, **Req**): Global push notification toggle.
*   `email_enabled` (Boolean, **Req**): Global email subscription toggle.

---

## 5. Validation Rules
1.  **Email String Verification**: Email must satisfy RFC 5322 regex checks.
2.  **Platform Alignment**: If `metadata.platform` is `padhaku-juniors`, `academic_details.branch_or_class` must contain values matching K-12 formats (e.g. "Class 8").
3.  **Encapsulation**: Raw credentials, authentication password hashes, and security logs must strictly remain out of this schema (delegated to isolated auth services).

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md).
*   Referenced by student submission logs (defined in [submission.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/assignment/submission.schema.md)) and leaderboard records (defined in [leaderboard.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/leaderboard/leaderboard.schema.md)).

---

## 7. Examples

### Engineering Student Example
```json
{
  "metadata": {
    "id": "u25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
    "platform": "padhaku-portal",
    "created_by": "system-registration",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": null,
    "version": 1,
    "language": "en",
    "status": "APPROVED",
    "visibility": "PUBLIC",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9820"
  },
  "email": "student.ayush@engineering.edu",
  "first_name": "Ayush",
  "last_name": "Pandey",
  "avatar_url": "https://storage.padhakuportal.com/avatars/u25-ayush.png",
  "role": "STUDENT",
  "academic_details": {
    "institution_id": "vtu",
    "branch_or_class": "Computer Science and Engineering",
    "semester_or_section": "6"
  },
  "account_status": "ACTIVE",
  "preferences": {
    "theme": "DARK",
    "notifications_enabled": true,
    "email_enabled": true
  }
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Decoupled Auth**: Security layers use JSON Web Tokens (JWT) mapped to the profile's ID. Storing passwords in other schemas protects user data from accidental exposures.
*   **Separation of Metrics**: Keeping user points, streaks, and analytics out of the user profile table prevents writes to the user document when a student completes a simple quiz.

### Common Mistakes
*   *Adding Passwords*: Writing encrypted password strings into this model.
*   *Hardcoded Institutions*: Storing colleges as strings instead of foreign keys that reference platform profile IDs.

---

## 9. Future Enhancements
*   **Parent Account Linkage**: Fields to reference parent/guardian accounts for school student dashboards (`parent_id: "UUID"`).
*   **SSO Login Mappings**: Support mappings for Google, GitHub, or Microsoft OAuth integrations.
