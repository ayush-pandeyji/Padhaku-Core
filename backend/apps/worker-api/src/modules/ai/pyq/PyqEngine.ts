// src/modules/ai/pyq/PyqEngine.ts
import { IPyqEngine, PyqReport } from './IPyqEngine';
import { PyqQueryDto } from './PyqQuery.dto';
import { PyqRepository, PYQRecord } from './PyqRepository';
import { ContentGenerator } from '../content/generator/ContentGenerator';
import { NotesEngine } from '../content/notes/NotesEngine';
import { ContentType } from '../content/types/ContentType';
import { NoteType } from '../content/types/NoteType.enum';
import type { ContentResponse } from '../content/types/ContentResponse';
import type { NoteRequest } from '../content/types/NoteRequest.dto';
import type { LoggerService } from '../../../lib/logger/logger.service';

/**
 * PYQ Intelligence Engine – Sprint 4
 */
export class PyqEngine implements IPyqEngine {
  constructor(
    private readonly logger: LoggerService,
    private readonly pyqRepository: PyqRepository,
    private readonly contentGenerator: ContentGenerator,
    private readonly notesEngine: NotesEngine,
  ) {}

  /**
   * Analyse PYQs matching the given query and optionally generate model answers / notes.
   */
  async analyse(query: PyqQueryDto): Promise<PyqReport> {
    this.logger.info('PyqEngine: starting analysis', {
      subject: query.subject,
      examType: query.examType,
    });

    // 1. Fetch matching PYQs from D1
    const questions = await this.pyqRepository.findByQuery(query);
    const mostFrequent = await this.pyqRepository.getTopFrequent(query.subject, 5);

    // 2. Compute analytics distributions
    const yearDistribution = this.computeYearDistribution(questions);
    const difficultyDistribution = this.computeDifficultyDistribution(questions);

    // 3. Optionally generate model answers
    let modelAnswers: ContentResponse[] | undefined;
    if (query.includeModelAnswer && questions.length > 0) {
      modelAnswers = await this.generateModelAnswersForList(questions.slice(0, 5)); // top 5 only
    }

    // 4. Optionally generate associated short notes
    let generatedNotesId: string | undefined;
    if (query.generateNotes) {
      try {
        const noteRequest: NoteRequest = {
          type: ContentType.SHORT_NOTES,
          subject: query.subject,
          semester: query.semester,
          branch: query.branch,
          university: query.university,
          noteType: NoteType.Short,
          options: { formatter: 'markdown', publish: 'draft' },
        };
        const notesResponse = await this.notesEngine.generate(noteRequest);
        generatedNotesId = notesResponse.metadata?.generatedAt; // use timestamp as reference
      } catch (error) {
        this.logger.warn('PyqEngine: failed to generate associated notes', { error });
      }
    }

    // 5. Emit analytics (fire-and-forget)
    this.emitAnalytics(query, questions.length).catch((e) =>
      this.logger.error('PyqEngine: analytics emit failed', { error: e }),
    );

    return {
      questions,
      totalFound: questions.length,
      mostFrequent,
      yearDistribution,
      difficultyDistribution,
      modelAnswers,
      generatedNotesId,
    };
  }

  /**
   * Generate an AI model answer for a specific PYQ by ID.
   */
  async generateModelAnswer(pyqId: string): Promise<ContentResponse> {
    this.logger.info('PyqEngine: generating model answer', { pyqId });

    const pyq = await this.pyqRepository.findById(pyqId);
    if (!pyq) {
      throw new Error(`PYQ record not found: ${pyqId}`);
    }

    const response = await this.contentGenerator.generate({
      type: ContentType.PYQ_SOLUTION,
      subject: pyq.subject,
      semester: pyq.semester,
      branch: pyq.branch,
      userPreferences: {
        question: pyq.question,
        marks: pyq.marks,
        examType: pyq.examType,
      },
      options: { formatter: 'markdown', publish: 'none' },
    });

    // Persist the model answer back to the repository
    await this.pyqRepository.updateModelAnswer(pyqId, response.content);

    return response;
  }

  // ─── Private Helpers ────────────────────────────────────────────────────────

  private async generateModelAnswersForList(questions: PYQRecord[]): Promise<ContentResponse[]> {
    const results: ContentResponse[] = [];
    for (const q of questions) {
      try {
        const answer = await this.generateModelAnswer(q.id);
        results.push(answer);
      } catch (error) {
        this.logger.warn('PyqEngine: failed to generate model answer for question', {
          id: q.id,
          error,
        });
      }
    }
    return results;
  }

  private computeYearDistribution(questions: PYQRecord[]): Record<number, number> {
    return questions.reduce<Record<number, number>>((acc, q) => {
      acc[q.year] = (acc[q.year] ?? 0) + 1;
      return acc;
    }, {});
  }

  private computeDifficultyDistribution(questions: PYQRecord[]): Record<string, number> {
    return questions.reduce<Record<string, number>>((acc, q) => {
      acc[q.difficulty] = (acc[q.difficulty] ?? 0) + 1;
      return acc;
    }, {});
  }

  private async emitAnalytics(query: PyqQueryDto, count: number): Promise<void> {
    this.logger.info('PyqEngine analytics', {
      eventType: 'engine_pyq_analysed',
      subject: query.subject,
      questionsFound: count,
      timestamp: new Date().toISOString(),
    });
  }
}
