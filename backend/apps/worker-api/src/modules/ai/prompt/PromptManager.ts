// src/modules/ai/prompt/PromptManager.ts
import { LoggerService } from '../../../lib/logger/logger.service';

/**
 * PromptManager manages prompt templates for different AI generation tasks.
 */
export class PromptManager {
  private templates: Record<string, string> = {
    // Notes templates
    'notes/chapter': `Generate comprehensive, well-structured chapter notes for the topic: {{subject}} (Semester: {{semester}}, Branch: {{branch}}, University: {{university}}).
Context: {{contextSummary}}
Include detailed conceptual explanations, important definitions, solved examples, and university exam patterns.`,
    
    'notes/unit': `Generate comprehensive unit notes for: {{subject}} (Semester: {{semester}}, Branch: {{branch}}, University: {{university}}).
Context: {{contextSummary}}
Format unit-wise with learning objectives, detailed content section, formulas, solved numericals, and exam tips.`,

    'notes/revision': `Generate concise revision notes for: {{subject}} (Semester: {{semester}}, Branch: {{branch}}, University: {{university}}).
Context: {{contextSummary}}
Include high-yield bullet points, must-remember formulas, key terms, common student mistakes, and a quick pre-exam checklist.`,

    'notes/short': `Generate exam-focused short notes for: {{subject}} (Semester: {{semester}}, Branch: {{branch}}).
Context: {{contextSummary}}
Provide short, 2-4 line summaries for every sub-topic, key one-liners, and core formulas.`,

    'notes/formula_sheet': `Generate a comprehensive formula sheet for: {{subject}} (Semester: {{semester}}, Branch: {{branch}}, University: {{university}}).
Context: {{contextSummary}}
List all formulas grouped by unit, defining variables, and specifying standard constants or rules.`,

    'notes/cheat_sheet': `Generate a single-page reference cheat sheet for: {{subject}} (Semester: {{semester}}, Branch: {{branch}}).
Context: {{contextSummary}}
Include bulleted definitions, core equations, steps for key algorithms, and exam gotchas.`,

    'notes/definition': `Generate a list of clear, exam-standard definitions for terms in: {{subject}} (Semester: {{semester}}, Branch: {{branch}}).
Context: {{contextSummary}}
Sort alphabetically, including brief examples and units for physical quantities.`,

    'notes/derivation': `Provide step-by-step mathematical or logical derivations for all major results in: {{subject}} (Semester: {{semester}}, Branch: {{branch}}, University: {{university}}).
Context: {{contextSummary}}
Specify goals, starting equations, assumptions, detailed algebraic steps, and physical significance of each derived formula.`,

    'notes/viva_question': `Generate common viva-voce questions and answers for: {{subject}} (Semester: {{semester}}, Branch: {{branch}}, University: {{university}}).
Context: {{contextSummary}}
Include basic, intermediate, advanced conceptual questions, practical precautions, and tips.`,

    'notes/faq': `Generate the most frequently asked questions and detailed answers for: {{subject}} (Semester: {{semester}}, Branch: {{branch}}).
Context: {{contextSummary}}
Address conceptual doubts, textbook questions, syllabus highlights, and typical problem-solving strategies.`,

    'notes/memory_trick': `Generate creative mnemonics, visual association maps, and memory tricks for: {{subject}} (Semester: {{semester}}, Branch: {{branch}}).
Context: {{contextSummary}}
Provide acronyms, catchphrases, story methods, and pattern recognition tools to easily memorize difficult concepts.`,

    'notes/last_minute': `Generate high-priority last-minute revision sheet for: {{subject}} (Semester: {{semester}}, Branch: {{branch}}).
Context: {{contextSummary}}
Include only must-know definitions, formulas, and 5 top-probability exam questions.`,

    'notes/flowchart': `Provide text-based ASCII flowcharts, process diagrams, and decision trees for key concepts in: {{subject}} (Semester: {{semester}}, Branch: {{branch}}).
Context: {{contextSummary}}`,

    'notes/table': `Generate comparison tables and side-by-side matrices contrasting key concepts in: {{subject}} (Semester: {{semester}}, Branch: {{branch}}).
Context: {{contextSummary}}`,

    // Content engine templates
    'content/NOTES': `Generate high-quality educational notes for: {{subject}} (Semester: {{semester}}, Branch: {{branch}}). Context: {{contextSummary}}`,
    
    'content/QUIZ': `Generate {{numQuestions}} multiple choice questions with options and explanations for: {{subject}}.
Difficulty: {{difficulty}}.
Topics: {{topics}}.
Format: {{formatInstruction}}`,

    'content/PYQ_SOLUTION': `Provide a comprehensive model answer for the following question on {{subject}}:
Question: {{question}}
Marks: {{marks}}
Exam Type: {{examType}}
Ensure step-by-step logic, clear headings, diagrams (described in text), and final verified answer.`,

    // Social Media templates
    'content/LINKEDIN_POST': `Write a highly engaging professional LinkedIn post about {{subject}}.
Campaign: {{campaignName}}
Audience: {{audience}}
Tone: {{tone}}
Hashtags: {{includeHashtags}}
CTA: {{includeCTA}}
SEO optimization: {{includeSEO}}
Instructions: {{additionalInstructions}}`,

    'content/INSTAGRAM_CAPTION': `Write an eye-catching Instagram caption about {{subject}}.
Audience: {{audience}}
Tone: {{tone}}
Hashtags: {{includeHashtags}}
CTA: {{includeCTA}}`,

    'content/TELEGRAM_MESSAGE': `Write a concise and informative message for a Telegram channel about {{subject}}.
Tone: {{tone}}
CTA: {{includeCTA}}`,

    'content/WHATSAPP_MESSAGE': `Write a clear and structured WhatsApp broadcast message about {{subject}}.
Tone: {{tone}}
CTA: {{includeCTA}}`,

    // Current Affairs templates
    'content/CURRENT_AFFAIRS': `Create a structured daily digest for Current Affairs Category: {{category}}.
Language: {{language}}
Include {{numStories}} main news stories, each containing a headline, a bulleted summary, background context, and a short assessment.`,
  };

  constructor(private readonly logger: LoggerService) {}

  public async getTemplate(key: string): Promise<string> {
    const template = this.templates[key];
    if (!template) {
      this.logger.warn(`Template key '${key}' not found, falling back to default notes template.`);
      return this.templates['notes/chapter'];
    }
    return template;
  }

  public getVersion(key: string): string {
    return '1.0.0';
  }
}
