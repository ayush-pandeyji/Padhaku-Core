# Social Media & Creative Studio Engine (Sprint 6)

The Social Media Engine generates platform-optimized visual/textual learning campaign posts for Twitter, LinkedIn, Instagram, Telegram, and WhatsApp.

## Features
- **Platform Optimization**: Tailors content length, layout, and tags based on platform guidelines.
- **Engaging Elements**: Dynamically appends relevant hashtags, call-to-actions (CTAs), and SEO descriptions.
- **R2 Archival**: Automatically backs up generated social content in Cloudflare R2 bucket.

## API Endpoint
`POST /api/v1/ai/social/generate`

### Request Body
```json
{
  "platform": "linkedin",
  "subject": "Important concepts in B-Tree Indexing",
  "campaignName": "weekly-learning",
  "tone": "educational",
  "includeHashtags": true,
  "includeCTA": true
}
```
