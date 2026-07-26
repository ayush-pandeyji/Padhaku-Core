// src/modules/learn/services/StudentMemoryService.ts

import type { KVNamespace } from '@cloudflare/workers-types';
import type { LoggerService } from '../../../lib/logger/logger.service';
import type { LearnRepository } from '../repositories/LearnRepository';
import type { StudentLearningProfile } from '../types/learn.types';

export class StudentMemoryService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: LearnRepository,
    private readonly cache: KVNamespace, // AI_CACHE or CONTENT_CACHE
  ) {}

  /**
   * Retrieves the full memory context, combining preferences, profile, and D1 records.
   */
  async getStudentContext(studentId: string): Promise<{ profile: StudentLearningProfile; memory: Record<string, string> }> {
    this.logger.info('StudentMemoryService: fetching student context', { studentId });

    // 1. Check cache first
    const cacheKey = `memory:ctx:${studentId}`;
    try {
      const cached = await this.cache.get(cacheKey);
      if (cached) {
        this.logger.debug('StudentMemoryService: Context Cache Hit');
        return JSON.parse(cached);
      }
    } catch (e) {
      this.logger.warn('StudentMemoryService: KV Cache get failed', { error: (e as Error).message });
    }

    // 2. Fetch profile from database
    let profile = await this.repository.getLearningProfile(studentId);
    if (!profile) {
      // Default fallback profile
      profile = await this.repository.upsertLearningProfile({
        studentId,
        preferredExplanationStyle: 'concept-first',
        preferredLanguage: 'English',
        averageAttentionSpanMinutes: 25,
        dailyStudyDurationMinutes: 120,
        difficultyPreference: 'medium',
      });
    }

    // 3. Fetch custom memories
    const memories = await this.repository.getMemory(studentId);
    const memoryMap: Record<string, string> = {};
    for (const m of memories) {
      memoryMap[m.memoryKey] = m.memoryValue;
    }

    const context = { profile, memory: memoryMap };

    // 4. Cache context
    try {
      await this.cache.put(cacheKey, JSON.stringify(context), { expirationTtl: 3600 }); // Cache for 1 hour
    } catch (e) {
      this.logger.warn('StudentMemoryService: KV Cache write failed', { error: (e as Error).message });
    }

    return context;
  }

  /**
   * Updates student learning profile.
   */
  async updateProfile(studentId: string, lp: Partial<StudentLearningProfile>): Promise<StudentLearningProfile> {
    this.logger.info('StudentMemoryService: updating learning profile', { studentId });

    const current = await this.getStudentContext(studentId);
    const updated = await this.repository.upsertLearningProfile({
      studentId,
      preferredExplanationStyle: lp.preferredExplanationStyle ?? current.profile.preferredExplanationStyle,
      preferredLanguage: lp.preferredLanguage ?? current.profile.preferredLanguage,
      averageAttentionSpanMinutes: lp.averageAttentionSpanMinutes ?? current.profile.averageAttentionSpanMinutes,
      dailyStudyDurationMinutes: lp.dailyStudyDurationMinutes ?? current.profile.dailyStudyDurationMinutes,
      difficultyPreference: lp.difficultyPreference ?? current.profile.difficultyPreference,
    });

    // Invalidate cache
    await this.cache.delete(`memory:ctx:${studentId}`).catch(() => {});

    return updated;
  }

  /**
   * Sets custom memory logs.
   */
  async setMemoryKey(studentId: string, key: string, value: string, category = 'preference'): Promise<void> {
    await this.repository.setMemory(studentId, key, value, category);
    await this.cache.delete(`memory:ctx:${studentId}`).catch(() => {});
  }

  /**
   * Resets student memory completely.
   */
  async resetMemory(studentId: string): Promise<void> {
    await this.repository.resetMemory(studentId);
    await this.cache.delete(`memory:ctx:${studentId}`).catch(() => {});
  }
}
