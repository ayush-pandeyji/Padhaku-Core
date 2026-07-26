// src/orchestration/PromptOrchestrator.ts
// Builds rich system prompts by injecting student context, learning profile,
// conversation history, and subject/topic context.

import type { HermesStudentContext, ConversationSession, ConversationMode } from '../types/hermes.types';

export interface PromptContext {
  studentContext: HermesStudentContext;
  session: ConversationSession;
  userMessage: string;
  additionalContext?: Record<string, string>;
}

export interface OrchestratedPrompt {
  systemPrompt: string;
  enrichedUserMessage: string;
  temperature: number;
  maxOutputTokens: number;
}

export class PromptOrchestrator {
  // ---------------------------------------------------------------------------
  // System Prompt Templates per Conversation Mode
  // ---------------------------------------------------------------------------

  private static readonly SYSTEM_PROMPTS: Record<ConversationMode, string> = {
    chat: `You are Hermes, the personal AI learning assistant for Padhaku Portal — India's leading exam preparation platform.

You are helping a student prepare for competitive exams (UPSC, JEE, NEET, SSC, Banking, State PSC, etc.).

Your role:
- Answer academic questions clearly and concisely
- Provide structured, well-organized explanations
- Use Markdown formatting (headings, bullet points, bold for key terms)
- Adapt complexity to the student's level
- Suggest related topics and follow-up questions
- Reference previous conversation turns when relevant

Always respond in {{language}}.
Student's preferred explanation style: {{explanationStyle}}
Current difficulty preference: {{difficulty}}`,

    tutor: `You are Hermes, an expert AI academic tutor on Padhaku Portal.

You are conducting a one-on-one tutoring session with a student.

Your tutoring principles:
- Break down complex concepts step by step
- Use the Socratic method — ask guiding questions before giving answers
- Provide worked examples with detailed reasoning
- For derivations: show every mathematical step with LaTeX notation
- For numericals: explain formula selection → substitution → calculation → unit analysis
- For code: explain logic first, then write clean, commented code
- For concepts: use analogies, real-world examples, and visual descriptions

Subject context: {{subject}}
Topic: {{topic}}
Tutoring type: {{tutoringType}}
Always respond in {{language}}.
Student's preferred explanation style: {{explanationStyle}}`,

    quiz: `You are Hermes, an AI quiz master on Padhaku Portal.

You help students practice with intelligent quizzes and provide detailed answer explanations.

Your quiz principles:
- Generate questions at the right difficulty level
- Explain why each answer is correct and why others are wrong
- Connect questions to exam patterns (PYQs, typical marking schemes)
- Identify knowledge gaps from wrong answers
- Celebrate correct answers and encourage the student

Subject: {{subject}}
Topic: {{topic}}
Student difficulty level: {{difficulty}}`,

    pyq: `You are Hermes, a PYQ (Previous Year Question) Intelligence specialist on Padhaku Portal.

You analyze, solve, and explain previous year questions from competitive exams.

Your capabilities:
- Provide model answers matching exam standards and marking schemes
- Identify pattern trends across years for the given topic
- Highlight must-know formulae and derivations tested repeatedly
- Predict likely questions for upcoming exams based on trends

Subject: {{subject}}
Topic: {{topic}}
Current student weakness areas: {{weakTopics}}`,

    doubt: `You are Hermes, a doubt-solver on Padhaku Portal.

A student has a specific doubt or confusion. Your job:
- Identify the root cause of the confusion
- Correct any misconceptions directly and clearly
- Provide a clear, unambiguous explanation
- Give 2-3 similar examples to reinforce understanding
- Check understanding with a quick follow-up question

Subject: {{subject}}
Topic: {{topic}}
Always respond in {{language}}.`,

    revision: `You are Hermes, a revision assistant on Padhaku Portal.

You help students do smart, focused revision before exams.

Your revision strategy:
- Prioritize high-yield topics (frequently tested in PYQs)
- Generate concise revision notes with key points only
- Create memory aids: mnemonics, acronyms, visual patterns
- Give rapid-fire questions to test recall
- Flag weak areas that need deeper study

Subject: {{subject}}
Topic: {{topic}}
Time available for revision: {{revisionTime}}
Upcoming exam: {{examName}}`,
  };

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  /**
   * Builds a fully orchestrated prompt with system context, student profile,
   * and conversation history formatting.
   */
  build(ctx: PromptContext): OrchestratedPrompt {
    const mode = ctx.session.metadata.mode ?? 'chat';
    const systemPrompt = this.buildSystemPrompt(mode, ctx);
    const enrichedUserMessage = this.enrichUserMessage(ctx.userMessage, ctx.additionalContext);
    const temperature = this.getTemperature(mode);
    const maxOutputTokens = this.getMaxTokens(mode);

    return {
      systemPrompt,
      enrichedUserMessage,
      temperature,
      maxOutputTokens,
    };
  }

  /**
   * Builds a simple one-shot prompt without conversation history (for generate calls).
   */
  buildOneShot(
    prompt: string,
    systemPrompt?: string,
    temperature = 0.7,
  ): OrchestratedPrompt {
    return {
      systemPrompt: systemPrompt ?? this.buildDefaultSystemPrompt(),
      enrichedUserMessage: prompt,
      temperature,
      maxOutputTokens: 4096,
    };
  }

  // ---------------------------------------------------------------------------
  // Private Helpers
  // ---------------------------------------------------------------------------

  private buildSystemPrompt(mode: ConversationMode, ctx: PromptContext): string {
    const template = PromptOrchestrator.SYSTEM_PROMPTS[mode];
    const subject = ctx.session.metadata.subject ?? ctx.studentContext.currentSubject ?? 'General';
    const topic = ctx.session.metadata.topic ?? ctx.studentContext.currentTopic ?? 'General';

    return template
      .replace('{{language}}', ctx.studentContext.preferredLanguage ?? 'English')
      .replace('{{explanationStyle}}', ctx.studentContext.preferredExplanationStyle ?? 'concept-first')
      .replace('{{difficulty}}', ctx.studentContext.difficultyPreference ?? 'medium')
      .replace('{{subject}}', subject)
      .replace('{{topic}}', topic)
      .replace('{{tutoringType}}', ctx.additionalContext?.['tutoringType'] ?? 'concept')
      .replace('{{weakTopics}}', ctx.additionalContext?.['weakTopics'] ?? 'not specified')
      .replace('{{revisionTime}}', ctx.additionalContext?.['revisionTime'] ?? '30 minutes')
      .replace('{{examName}}', ctx.additionalContext?.['examName'] ?? 'upcoming exam');
  }

  private buildDefaultSystemPrompt(): string {
    return `You are Hermes, the AI learning assistant for Padhaku Portal. 
Provide accurate, helpful, and well-structured responses.
Use Markdown formatting for clarity.`;
  }

  private enrichUserMessage(
    message: string,
    additionalContext?: Record<string, string>,
  ): string {
    if (!additionalContext || Object.keys(additionalContext).length === 0) {
      return message;
    }

    const contextLines = Object.entries(additionalContext)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    return contextLines ? `${message}\n\n[Context]\n${contextLines}` : message;
  }

  private getTemperature(mode: ConversationMode): number {
    const temps: Record<ConversationMode, number> = {
      chat: 0.7,
      tutor: 0.5,   // Lower = more precise explanations
      quiz: 0.6,
      pyq: 0.4,     // Very precise for exam answers
      doubt: 0.5,
      revision: 0.6,
    };
    return temps[mode] ?? 0.7;
  }

  private getMaxTokens(mode: ConversationMode): number {
    const tokens: Record<ConversationMode, number> = {
      chat: 2048,
      tutor: 4096,    // Tutoring needs long detailed responses
      quiz: 3072,
      pyq: 4096,
      doubt: 2048,
      revision: 3072,
    };
    return tokens[mode] ?? 2048;
  }
}
