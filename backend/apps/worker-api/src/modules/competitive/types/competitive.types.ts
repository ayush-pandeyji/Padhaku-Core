// src/modules/competitive/types/competitive.types.ts

export interface PyqPaper {
  id: string;
  university?: string;
  exam: string; // GTU, GATE, JEE, NEET, UPSC, SSC, Banking, Railway, State Exams, etc.
  course?: string;
  branch?: string;
  semester?: number;
  subject: string;
  subjectCode?: string;
  examType?: string;
  session?: string;
  year: number;
  month?: string;
  marks?: number;
  durationMinutes?: number;
  createdAt: string;
  updatedAt: string;
}

export interface PyqExtractedQuestion {
  id: string;
  paperId?: string;
  questionNumber: string;
  questionText: string;
  marks: number;
  questionType: string; // mcq, msq, numerical, fill_blank, match, true_false, assertion_reason, case_study, paragraph, coding, subjective, diagram, formula, image
  difficulty: string; // easy, medium, hard, expert
  bloomTaxonomy: string; // Remember, Understand, Apply, Analyze, Evaluate, Create
  keywords?: string[]; // Parsed from JSON
  chapter?: string;
  unit?: string;
  topic?: string;
  subtopic?: string;
  isNumerical: boolean;
  isTheory: boolean;
  diagramPresent: boolean;
  repeatedFlag: boolean;
  expectedTimeSeconds?: number;
  questionEmbedding?: number[]; // Parsed from JSON
  createdAt: string;
  updatedAt: string;
}

export interface PyqAnalytics {
  id: string;
  subject: string;
  exam: string;
  repeatedConcepts: Array<{ concept: string; count: number }>;
  frequentTopics: Array<{ topic: string; count: number }>;
  importantDerivations: Array<{ derivationText: string; frequency: number }>;
  importantNumericals: Array<{ numericalText: string; frequency: number }>;
  mostRepeatedDefinitions: Array<{ definitionText: string; frequency: number }>;
  chapterWeightage: Record<string, number>;
  topicWeightage: Record<string, number>;
  unitWeightage: Record<string, number>;
  trendsOverYears: Record<number, { count: number; averageMarks: number }>;
  patternChanges?: string;
  difficultyEvolution?: Record<string, number>;
  predictedImportantTopics: Array<{ topic: string; probabilityScore: number }>;
  predictedProbableQuestions: Array<{
    questionText: string;
    probabilityScore: number;
    confidenceScore: number;
    reasoning: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeNode {
  id: string;
  nodeType: 'subject' | 'chapter' | 'topic' | 'subtopic' | 'question' | 'concept' | 'formula' | 'definition' | 'numerical' | 'derivation' | 'example';
  name: string;
  description?: string;
  metaPayload?: Record<string, any>;
  createdAt: string;
}

export interface KnowledgeEdge {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  relationType: 'belongs_to' | 'contains' | 'requires' | 'formula_for' | 'definition_for' | 'derivation_for' | 'similar_to';
  weight: number;
  createdAt: string;
}

export interface StudentKnowledgeProfile {
  id: string;
  studentId: string;
  subject: string;
  chapter: string;
  topic: string;
  masteryScore: number; // 0.0 - 1.0
  confidenceScore: number; // 0.0 - 1.0
  learningGapScore: number; // 0.0 - 1.0
  forgettingProbability: number; // 0.0 - 1.0
  lastReviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentQuizAnalytics {
  id: string;
  studentId: string;
  quizId?: string;
  attemptId?: string;
  accuracy: number;
  averageTimePerQuestion: number;
  correctPercentage: number;
  wrongPercentage: number;
  skippedPercentage: number;
  speed: number;
  weakChapters?: string[];
  weakTopics?: string[];
  createdAt: string;
}
