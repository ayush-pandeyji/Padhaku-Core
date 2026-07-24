import { Context } from 'hono';
import { inject, injectable } from 'tsyringe';
import { IAIGateway } from '../../interfaces/IAIGateway';
import { IProviderManager } from '../../interfaces/IProviderManager';
import { IWorkflowEngine } from '../../interfaces/IWorkflowEngine';
import { IPromptManager } from '../../interfaces/IPromptManager';
import { ILogger } from '../../../../shared/logger';
import { AIRequest, AIResponse } from '../../types/AIRequest';

/**
 * AIGateway – HTTP entry point for all AI operations.
 * Expects a JSON body matching AIRequest and returns AIResponse.
 */
@injectable()
export class AIGateway implements IAIGateway {
  constructor(
    @inject('Logger') private logger: ILogger,
    @inject('ProviderManager') private providerManager: IProviderManager,
    @inject('WorkflowEngine') private workflowEngine: IWorkflowEngine,
    @inject('PromptManager') private promptManager: IPromptManager,
  ) {}

  async handle(ctx: Context): Promise<Response> {
    try {
      const payload: AIRequest = await ctx.req.json();
      this.logger.info('AI request received', { operation: payload.operation, userId: payload.userId });

      const provider = this.providerManager.getProvider(payload.provider);
      const result = await this.workflowEngine.execute(payload, provider, this.promptManager);

      const response: AIResponse = { success: true, data: result };
      return ctx.json(response);
    } catch (err) {
      this.logger.error('AI request failed', { error: err });
      const response: AIResponse = { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
      return ctx.json(response, 500);
    }
  }
}
