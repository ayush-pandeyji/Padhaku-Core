// src/modules/competitive/services/KnowledgeGraphService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { CompetitiveRepository } from '../repositories/CompetitiveRepository';
import type { KnowledgeNode, KnowledgeEdge } from '../types/competitive.types';

export class KnowledgeGraphService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: CompetitiveRepository,
  ) {}

  /**
   * Registers a node in the graph.
   */
  async addNode(
    id: string,
    nodeType: KnowledgeNode['nodeType'],
    name: string,
    description?: string,
    metaPayload?: Record<string, any>,
  ): Promise<KnowledgeNode> {
    const node: KnowledgeNode = {
      id,
      nodeType,
      name,
      description,
      metaPayload,
      createdAt: new Date().toISOString(),
    };
    await this.repository.createKnowledgeNode(node);
    return node;
  }

  /**
   * Links two nodes with a weighted relationship.
   */
  async linkNodes(
    sourceNodeId: string,
    targetNodeId: string,
    relationType: KnowledgeEdge['relationType'],
    weight = 1.0,
  ): Promise<KnowledgeEdge> {
    const edge: KnowledgeEdge = {
      id: crypto.randomUUID(),
      sourceNodeId,
      targetNodeId,
      relationType,
      weight,
      createdAt: new Date().toISOString(),
    };
    await this.repository.createKnowledgeEdge(edge);
    return edge;
  }

  /**
   * Discovers similar or related nodes (Similarity Search).
   */
  async findSimilarConcepts(nodeId: string): Promise<any[]> {
    this.logger.info('KnowledgeGraphService: finding similar concepts', { nodeId });
    return this.repository.getRelatedNodes(nodeId);
  }

  /**
   * Extracts nodes and creates graph relations from a set of questions.
   */
  async ingestQuestionsToGraph(subject: string, questions: any[]): Promise<void> {
    this.logger.info('KnowledgeGraphService: ingesting questions to graph', { subject, count: questions.length });

    // Ensure subject node exists
    const subjectNodeId = `sub_${subject.toLowerCase().replace(/\s+/g, '_')}`;
    await this.addNode(subjectNodeId, 'subject', subject, `Subject Node: ${subject}`).catch(() => {});

    for (const q of questions) {
      const qNodeId = q.id;
      // Add Question Node
      await this.addNode(qNodeId, 'question', `Question: ${q.questionNumber || 'General'}`, q.questionText, {
        marks: q.marks,
        type: q.questionType,
        bloomTaxonomy: q.bloomTaxonomy,
      }).catch(() => {});

      // Link Question to Subject
      await this.linkNodes(qNodeId, subjectNodeId, 'belongs_to').catch(() => {});

      // Add Chapter Node if present
      if (q.chapter) {
        const chapNodeId = `chap_${q.chapter.toLowerCase().replace(/\s+/g, '_')}`;
        await this.addNode(chapNodeId, 'chapter', q.chapter).catch(() => {});
        await this.linkNodes(chapNodeId, subjectNodeId, 'belongs_to').catch(() => {});
        await this.linkNodes(qNodeId, chapNodeId, 'belongs_to').catch(() => {});

        // Add Topic Node if present
        if (q.topic) {
          const topicNodeId = `topic_${q.topic.toLowerCase().replace(/\s+/g, '_')}`;
          await this.addNode(topicNodeId, 'topic', q.topic).catch(() => {});
          await this.linkNodes(topicNodeId, chapNodeId, 'belongs_to').catch(() => {});
          await this.linkNodes(qNodeId, topicNodeId, 'belongs_to').catch(() => {});
        }
      }

      // Add Formula node if the question is formula-based or numerical
      if (q.isNumerical && q.keywords) {
        for (const kw of q.keywords) {
          if (kw.toLowerCase().includes('formula') || kw.toLowerCase().includes('equation')) {
            const formulaNodeId = `formula_${kw.toLowerCase().replace(/\s+/g, '_')}`;
            await this.addNode(formulaNodeId, 'formula', kw, `Formula relation derived from question`).catch(() => {});
            await this.linkNodes(formulaNodeId, qNodeId, 'formula_for').catch(() => {});
          }
        }
      }
    }
  }
}
