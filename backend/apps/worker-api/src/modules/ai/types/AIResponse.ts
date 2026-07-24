export interface AIResponse {
  /** Indicates success of the AI operation */
  success: boolean;
  /** Result data when successful */
  data?: unknown;
  /** Error message when not successful */
  error?: string;
}
