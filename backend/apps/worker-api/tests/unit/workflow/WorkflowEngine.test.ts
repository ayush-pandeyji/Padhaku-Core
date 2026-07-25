// tests/unit/workflow/WorkflowEngine.test.ts
import { describe, it, expect, vi } from 'vitest';
import { WorkflowEngine } from '../../../src/modules/workflow/WorkflowEngine';
import { WorkflowScheduler } from '../../../src/modules/workflow/WorkflowScheduler';
import { QueueManager } from '../../../src/modules/workflow/QueueManager';
import { WorkflowDefinition } from '../../../src/modules/workflow/types/workflow.types';

describe('Workflow & Automation Engine Unit Tests', () => {
  
  it('should evaluate trigger conditions successfully', async () => {
    const engine = new WorkflowEngine();
    const wf: WorkflowDefinition = {
      id: 'wf_test',
      name: 'Test Branch Filter',
      trigger: 'manual',
      conditions: [
        { field: 'branch', operator: 'equals', value: 'CSE' }
      ],
      actions: [
        { type: 'publish_cms' }
      ]
    };

    // Case A: Condition matches
    const log1 = await engine.execute(wf, { branch: 'CSE' });
    expect(log1.status).toBe('completed');
    expect(log1.logs).toContain('All workflow pipeline actions executed successfully.');

    // Case B: Condition fails
    const log2 = await engine.execute(wf, { branch: 'ECE' });
    expect(log2.status).toBe('completed');
    expect(log2.logs).toContain('Conditions not met. Skipping workflow actions.');
  });

  it('should respect holiday skip policies in WorkflowScheduler', () => {
    const scheduler = new WorkflowScheduler();
    
    // Day matches a public holiday: Independence Day 2026-08-15
    const holidayDate = new Date('2026-08-15T10:00:00Z');
    const shouldRunOnHoliday = scheduler.shouldExecute('0 10 * * *', 'UTC', true, holidayDate);
    expect(shouldRunOnHoliday).toBe(false);

    // Day matches a regular weekday: 2026-08-14
    const normalDate = new Date('2026-08-14T10:00:00Z');
    const shouldRunNormally = scheduler.shouldExecute('0 10 * * *', 'UTC', true, normalDate);
    expect(shouldRunNormally).toBe(true);
  });

  it('should evaluate complex cron patterns in WorkflowScheduler correctly', () => {
    const scheduler = new WorkflowScheduler();

    // 1. Step patterns (e.g. every 15 mins)
    const timeMatch15 = new Date('2026-08-14T10:15:00Z');
    const timeNoMatch15 = new Date('2026-08-14T10:17:00Z');
    expect(scheduler.shouldExecute('*/15 * * * *', 'UTC', false, timeMatch15)).toBe(true);
    expect(scheduler.shouldExecute('*/15 * * * *', 'UTC', false, timeNoMatch15)).toBe(false);

    // 2. Comma lists (e.g. minutes 0, 15, 30)
    const timeMatchList = new Date('2026-08-14T10:30:00Z');
    const timeNoMatchList = new Date('2026-08-14T10:20:00Z');
    expect(scheduler.shouldExecute('0,15,30 * * * *', 'UTC', false, timeMatchList)).toBe(true);
    expect(scheduler.shouldExecute('0,15,30 * * * *', 'UTC', false, timeNoMatchList)).toBe(false);

    // 3. Ranges (e.g. hours 9-17)
    const timeMatchRange = new Date('2026-08-14T12:00:00Z');
    const timeNoMatchRange = new Date('2026-08-14T18:00:00Z');
    expect(scheduler.shouldExecute('0 9-17 * * *', 'UTC', false, timeMatchRange)).toBe(true);
    expect(scheduler.shouldExecute('0 9-17 * * *', 'UTC', false, timeNoMatchRange)).toBe(false);
  });

  it('should queue actions with QueueManager', async () => {
    const mockQueue = {
      send: vi.fn().mockResolvedValue(undefined)
    };
    const manager = new QueueManager(mockQueue);

    const msgId = await manager.enqueue('wf_id', 'generate_notes', { subject: 'Database Systems' });
    expect(msgId).toBeDefined();
    expect(mockQueue.send).toHaveBeenCalled();
  });
});
