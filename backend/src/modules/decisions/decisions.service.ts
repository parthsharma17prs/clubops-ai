import { prisma } from '../../db/prisma.js';
import { realtimeHub } from '../../realtime/socket.js';

export interface DecisionRecord {
  id: string;
  eventId: string;
  meetingId?: string | null;
  decision: string;
  status: string; // CONFIRMED, PROPOSED, SUPERSEDED
  category?: string | null; // VENUE, BUDGET, SCHEDULE, GENERAL
  rationale?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export class DecisionsService {
  async getEventDecisions(eventId: string): Promise<DecisionRecord[]> {
    return prisma.decision.findMany({
      where: { eventId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createDecision(data: {
    eventId: string;
    meetingId?: string | null;
    decision: string;
    status?: string;
    category?: string | null;
    rationale?: string | null;
  }): Promise<DecisionRecord> {
    const created = await prisma.decision.create({
      data: {
        eventId: data.eventId,
        meetingId: data.meetingId || null,
        decision: data.decision,
        status: data.status || 'CONFIRMED',
        category: data.category || 'GENERAL',
        rationale: data.rationale || null,
      },
    });

    realtimeHub.broadcastToEvent(data.eventId, {
      type: 'DECISION_CREATED',
      payload: created,
    });

    return created;
  }

  async updateDecision(id: string, data: Partial<DecisionRecord>): Promise<DecisionRecord | null> {
    const current = await prisma.decision.findUnique({ where: { id } });
    if (!current) return null;

    const updated = await prisma.decision.update({
      where: { id },
      data: {
        decision: data.decision ?? current.decision,
        status: data.status ?? current.status,
        category: data.category ?? current.category,
        rationale: data.rationale ?? current.rationale,
      },
    });

    realtimeHub.broadcastToEvent(current.eventId, {
      type: 'DECISION_UPDATED',
      payload: updated,
    });

    return updated;
  }

  async deleteDecision(id: string): Promise<boolean> {
    const existing = await prisma.decision.findUnique({ where: { id } });
    if (!existing) return false;

    await prisma.decision.delete({ where: { id } });
    realtimeHub.broadcastToEvent(existing.eventId, {
      type: 'DECISION_DELETED',
      payload: { id, eventId: existing.eventId },
    });
    return true;
  }
}

export const decisionsService = new DecisionsService();
