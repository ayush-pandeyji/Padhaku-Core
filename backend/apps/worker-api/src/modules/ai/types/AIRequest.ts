export interface AIRequest {
  /** Unique identifier for the request (client‑generated) */
  requestId: string;
  /** Identifier of the user performing the operation */
  userId: string;
  /** Operation name – maps to a workflow (e.g., "generate_notes") */
  operation: string;
  /** Optional provider override (e.g., "gemini", "openai") */
  provider?: string;
  /** Payload specific to the workflow – free form */
  payload: Record<string, unknown>;
}
