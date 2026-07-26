// src/modules/realtime/services/LiveQuizService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { RealtimeRepository } from '../repositories/RealtimeRepository';
import type { QuizRoom, RoomParticipant } from '../types/realtime.types';

export class LiveQuizService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: RealtimeRepository,
  ) {}

  /**
   * Creates a live multiplayer room.
   */
  async createRoom(hostId: string, quizId?: string): Promise<QuizRoom> {
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.logger.info('LiveQuizService: creating multiplayer room', { hostId, roomCode });

    return this.repository.createRoom({
      roomCode,
      hostId,
      quizId,
      timerSeconds: 30,
    });
  }

  /**
   * Allows students to join a room.
   */
  async joinRoom(roomCode: string, studentId: string): Promise<RoomParticipant> {
    this.logger.info('LiveQuizService: student joining room', { roomCode, studentId });

    const room = await this.repository.getRoomByCode(roomCode);
    if (!room) {
      throw new Error(`Room with code ${roomCode} not found.`);
    }

    return this.repository.addParticipant(room.id, studentId);
  }

  /**
   * Updates scores and recalculates participant standings.
   */
  async submitAnswer(roomId: string, studentId: string, isCorrect: boolean, timeTakenSeconds: number): Promise<{ score: number; participants: RoomParticipant[] }> {
    this.logger.info('LiveQuizService: submit answer', { roomId, studentId });

    if (isCorrect) {
      // Calculate dynamic score (max 1000, decays with time taken)
      const score = Math.max(100, 1000 - timeTakenSeconds * 30);
      await this.repository.updateParticipantScore(roomId, studentId, score);
    }

    const participants = await this.repository.getParticipants(roomId);
    
    // Sort and map rank
    let rank = 1;
    const rankedParts = participants.map((p, idx) => ({
      ...p,
      rank: idx + 1,
    }));

    return {
      score: rankedParts.find(p => p.studentId === studentId)?.score || 0,
      participants: rankedParts,
    };
  }
}
