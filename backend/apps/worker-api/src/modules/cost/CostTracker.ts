// src/modules/cost/CostTracker.ts
import { Logger } from '../../lib/logger/logger.service';
import { MetricsCollector } from '../observability/MetricsCollector';

export interface ModelPricing {
  inputTokenCostPerMillion: number;
  outputTokenCostPerMillion: number;
}

export class CostTracker {
  private static readonly logger = Logger;

  // Simple daily cost totals representation in memory
  private static dailyCostUSD = 0;
  private static readonly dailyBudgetLimitUSD = 10.00;

  // Pricing constants (Gemini model rates as reference)
  private static readonly pricingRegistry: Record<string, ModelPricing> = {
    'gemini-1.5-flash': {
      inputTokenCostPerMillion: 0.075,
      outputTokenCostPerMillion: 0.30,
    },
    'gemini-1.5-pro': {
      inputTokenCostPerMillion: 1.25,
      outputTokenCostPerMillion: 5.00,
    }
  };

  /**
   * Tracks an AI invocation, calculates cost, and triggers alerts if budget limit is crossed.
   */
  public static trackInvocation(
    modelName: string,
    inputTokens: number,
    outputTokens: number
  ): number {
    const pricing = this.pricingRegistry[modelName] || this.pricingRegistry['gemini-1.5-flash'];
    
    const inputCost = (inputTokens / 1_000_000) * pricing.inputTokenCostPerMillion;
    const outputCost = (outputTokens / 1_000_000) * pricing.outputTokenCostPerMillion;
    const totalCost = inputCost + outputCost;

    this.dailyCostUSD += totalCost;

    // Log to static observability collector
    MetricsCollector.logAIRequest(inputTokens + outputTokens, totalCost);

    // Budget Limit Alert Checks
    if (this.dailyCostUSD >= this.dailyBudgetLimitUSD) {
      this.logger.error('BUDGET ALERT: Platform daily AI cost budget exceeded!', {
        dailyCost: this.dailyCostUSD,
        limit: this.dailyBudgetLimitUSD,
      });
    }

    return totalCost;
  }

  public static getDailyCost(): number {
    return Number(this.dailyCostUSD.toFixed(5));
  }

  public static reset() {
    this.dailyCostUSD = 0;
  }
}
