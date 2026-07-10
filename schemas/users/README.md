# Users Schema Domain

This directory defines the data schemas for student and teacher profiles, roles, and academic enrollments in the Padhaku Ecosystem.

---

## 1. Overview
The users folder structures profile data. It handles email logins, name strings, and user roles (e.g. Student, Teacher, Admin), and stores academic references (such as college name or standard school classes).

## 2. Folder Purpose
To maintain identity standards. Designing a canonical user schema ensures that authentication APIs, content logs, and analytics metrics share a single representation of student metadata, making user management clean and scalable.

## 3. Design Philosophy
*   **Role Segregation**: User permissions are governed by explicit role enums, preventing administrative privilege escalation.
*   **Separation of Progress**: Detailed learning stats (streaks, badges, analytics) are decoupled into dedicated schemas (`leaderboard`, `analytics`) to maintain quick profile load times.
*   **Auditability**: Every user contains creation timestamps, terms-of-service flags, and active/disabled statuses.

## 4. File Descriptions
*   [user.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/users/user.schema.md): Data schema for user profiles, roles, academic details, and statuses.

## 5. Examples
For code-level examples of user payloads, see [user.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/users/user.schema.md) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce institutional integrations (e.g. Single Sign-On / SSO):
1.  Extend `user.schema.md` with an `sso_provider` object block.
2.  Map fields like `oauth_id`, `provider_type`, and `sync_tokens`.
3.  Deploy. Students can now log in using their university google credentials.

## 7. Best Practices
1.  **Format Constraints**: Verify email strings using standard regex rules.
2.  **No Points Retention**: Avoid storing XP points in the user profile. XP points belong in the leaderboard schema.
3.  **Encapsulation**: Keep passwords and sensitive credentials strictly out of this schema. This schema represents public/internal profiles, not security tables.
