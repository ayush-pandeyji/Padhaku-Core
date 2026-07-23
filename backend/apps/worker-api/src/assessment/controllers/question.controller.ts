import type { Context } from 'hono';
import { sendSuccess } from '../../utils/response.utils';
import { QuestionRepository } from '../repositories/question.repository';
import { QuestionService } from '../services/question.service';
import type { QuestionDifficulty, QuestionStatus, QuestionType } from '../types/assessment.types';

export class QuestionController {
  private getService(c: Context): QuestionService {
    const repo = new QuestionRepository(c.env.DB);
    return new QuestionService(repo);
  }

  public createQuestion = async (c: Context): Promise<Response> => {
    const body = c.get('body');
    const service = this.getService(c);
    const question = await service.createQuestion(body);
    return sendSuccess(c, { question }, 201);
  };

  public getQuestion = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const question = await service.getQuestionById(id);
    return sendSuccess(c, { question }, 200);
  };

  public listQuestions = async (c: Context): Promise<Response> => {
    const quizId = c.req.query('quizId');
    const subjectId = c.req.query('subjectId');
    const questionType = c.req.query('questionType') as QuestionType | undefined;
    const difficulty = c.req.query('difficulty') as QuestionDifficulty | undefined;
    const status = c.req.query('status') as QuestionStatus | undefined;

    const service = this.getService(c);
    const questions = await service.listQuestions({
      quizId,
      subjectId,
      questionType,
      difficulty,
      status,
    });
    return sendSuccess(c, { questions, total: questions.length }, 200);
  };

  public updateQuestion = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const body = c.get('body');
    const service = this.getService(c);
    const updated = await service.updateQuestion(id, body);
    return sendSuccess(c, { question: updated }, 200);
  };

  public deleteQuestion = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    await service.deleteQuestion(id);
    return sendSuccess(c, { message: `Question '${id}' deleted successfully.` }, 200);
  };

  public importQuestions = async (c: Context): Promise<Response> => {
    const rawJson = await c.req.text();
    const subjectId = c.req.query('subjectId');
    const service = this.getService(c);
    const result = await service.importQuestionsJson(rawJson, subjectId);
    return sendSuccess(c, result, 201);
  };

  public exportQuestions = async (c: Context): Promise<Response> => {
    const subjectId = c.req.query('subjectId');
    const service = this.getService(c);
    const questions = await service.exportQuestionsJson(subjectId);
    return sendSuccess(c, { questions, count: questions.length }, 200);
  };
}
