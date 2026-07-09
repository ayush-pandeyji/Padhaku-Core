# Gemini API Integration Blueprint

Google Gemini API integration standards.

---

## 1. Execution Guidelines
- Default models: `gemini-1.5-pro` for reasoning, `gemini-1.5-flash` for fast generations.
- System parameters: Set temperature bounds (0.2 for strict JSON, 0.7 for creative writing).
- Load connection keys using environment parameters.
