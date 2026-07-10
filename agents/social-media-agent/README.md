# Social Media Curation Agent

The **Social Media Curation Agent** formats study tips, facts, exam alerts, and educational quiz snippets into highly engaging posts customized for major social media platforms (such as X/Twitter, LinkedIn, and Instagram). It maintains automated approval workflows to guarantee that all outgoing copy meets educational standards before publication.

---

## 1. Purpose
The Social Media Agent bridges the gap between structured student study material in Padhaku-Core and external public platforms. By formatting notes and questions into digestible social posts, it helps grow the brand, drive traffic to the main portal, and keep student communities updated.

---

## 2. Responsibilities
- **Post Formatter**: Converting study guides, news cards, or quiz summaries into correct platform shapes (e.g., character-limited tweets, threaded updates, image captions).
- **Campaign Organizer**: Managing content calendars, hashtag strategies, and scheduled publishing times.
- **Visual Mapping**: Coordinating with image rendering engines to overlay facts and question blocks on standard brand images.
- **Approval Queue Processing**: Submitting drafts to approval gate channels to enforce human-in-the-loop review.
- **Performance Evaluation**: Logging engagement numbers (likes, retweets, comments) to adjust upcoming copywriting prompts.

---

## 3. Scope
- **In-Scope**:
  - Drafting educational posts based on approved Padhaku learning assets.
  - Creating visual overlay specifications for question cards.
  - Tracking post interaction metrics to optimize copy quality.
  - Enforcing a strict multi-step approval process.
- **Out-of-Scope**:
  - Running paid advertisements or budget auctions.
  - Answering support direct messages (DMs) or community comments.
  - Posting unapproved drafts (blocked by hard-coded approval gates).

---

## 4. Inputs & Outputs

### Inputs
- **Base Learning Asset**: Study note block, daily news ID, or quiz question.
- **Platform Specs**: Array of networks (e.g. `['x', 'linkedin']`).
- **Campaign Metadata**: Tone variables (informative, motivational, urgent).

### Outputs
- **Post Drafts**: Mapped draft texts, image overlays, schedule plans, and approval signatures.

---

## 5. Related Agents & Integrations
- **[study-material-agent](file:///a:/GitHub/Padhaku-Core/agents/study-material-agent/)**: Source of core study notes and course definitions.
- **[quiz-agent](file:///a:/GitHub/Padhaku-Core/agents/quiz-agent/)**: Source of student questions and flashcard concepts.
- **[analytics-agent](file:///a:/GitHub/Padhaku-Core/agents/analytics-agent/)**: Feeds post engagement data back to the curation prompts.
- **[notification-agent](file:///a:/GitHub/Padhaku-Core/agents/notification-agent/)**: Notifies the admin team of outstanding approval queue items.

---

## 6. Non-Responsibilities
- Does not interact with student databases directly.
- Does not edit study resources.
- Does not handle billing or subscription databases.

---

## 7. Examples
Below is an example of a drafted social media content item:

```json
{
  "draft_id": "soc_78fa9811_2026",
  "source_asset_id": "q_982c76d1",
  "scheduled_at": "2026-07-11T09:00:00Z",
  "platforms": {
    "x": {
      "text": "Quiz Time! 🧠\nWhich article of the Indian Constitution outlines the Finance Commission?\n\nTest your prep and comment below! 👇 #UPSC #CivilsPrep",
      "media_urls": ["https://storage.padhakuportal.com/media/social/q_982c76d1_x.png"]
    },
    "linkedin": {
      "text": "Devolution of tax revenue is one of the most critical aspects of fiscal federalism in India. The 16th Finance Commission has initiated conversations. Learn why Article 280 governs this setup and how it impacts state resources...\n\nRead the full digest on Padhaku Portal.",
      "media_urls": ["https://storage.padhakuportal.com/media/social/q_982c76d1_li.png"]
    }
  },
  "approval_status": "PENDING_REVIEW"
}
```

---

## 8. Acceptance Criteria
- Post lengths must be validated against platform limits before queuing.
- All posts must include relevant educational hashtags.
- Standard approval signature must be attached before the post enters the publish-ready queue.
- Engagement logs must update every 24 hours.

---

## 9. Definition of Done (DoD)
1. Unit tests for character limit checking and hashtag validation pass.
2. Verified that approval gates prevent execution of posts marked `DRAFT` or `REJECTED`.
3. Local integrations tested.
4. Documentation updated.
5. Deployed to production environments.
