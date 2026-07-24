// tests/unit/cost/cost.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CostTracker } from '../../../src/modules/cost/CostTracker';
import { MetricsCollector } from '../../../src/modules/observability/MetricsCollector';
import { Logger } from '../../../src/lib/logger/logger.service';

describe('AI Cost Tracker Unit Tests', () => {

  beforeEach(() => {
    CostTracker.reset();
    MetricsCollector.reset();
  });

  it('should calculate cost based on input/output tokens correctly', () => {
    // 1M input tokens + 1M output tokens on gemini-1.5-flash
    // Cost = (1 * 0.075) + (1 * 0.30) = $0.375
    const cost = CostTracker.trackInvocation('gemini-1.5-flash', 1_000_000, 1_000_000);
    expect(cost).toBe(0.375);
    expect(CostTracker.getDailyCost()).toBe(0.375);
  });

  it('should log AI requests metrics correctly', () => {
    CostTracker.trackInvocation('gemini-1.5-flash', 1000, 2000);
    const metrics = MetricsCollector.getMetrics();
    expect(metrics.aiRequestsCount).toBe(1);
    expect(metrics.aiTokensCount).toBe(3000);
    expect(metrics.aiCostsSumUSD).toBeGreaterThan(0);
  });

  it('should log a budget error when limit is exceeded', () => {
    const loggerErrorSpy = vi.spyOn(Logger, 'error');
    
    // Call with extremely large tokens quantity to exceed daily budget limit of $10.00
    CostTracker.trackInvocation('gemini-1.5-pro', 10_000_000, 10_000_000);

    expect(loggerErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('BUDGET ALERT: Platform daily AI cost budget exceeded!'),
      expect.any(Object)
    );

    loggerErrorSpy.mockRestore();
  });
});
