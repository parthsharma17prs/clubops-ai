import mongoose, { Model } from 'mongoose';
import { connectMongoDB, pingMongoDB } from './mongodb.js';
import {
  UserModel,
  OtpVerificationModel,
  ClubModel,
  ClubMemberModel,
  TeamModel,
  EventModel,
  TaskModel,
  TaskDependencyModel,
  VolunteerModel,
  VolunteerSkillModel,
  MeetingModel,
  MeetingActionItemModel,
  RiskModel,
  DocumentModel,
  DocumentChunkModel,
  AnnouncementModel,
  NotificationModel,
  ActivityLogModel,
  AiActionModel,
  AiConversationModel,
  AiMessageModel,
  EventMetricModel,
  DecisionModel,
} from '../models/index.js';

type ModelKey =
  | 'user'
  | 'otpVerification'
  | 'club'
  | 'clubMember'
  | 'team'
  | 'event'
  | 'task'
  | 'taskDependency'
  | 'volunteer'
  | 'volunteerSkill'
  | 'meeting'
  | 'meetingActionItem'
  | 'risk'
  | 'document'
  | 'documentChunk'
  | 'announcement'
  | 'notification'
  | 'activityLog'
  | 'aiAction'
  | 'aiConversation'
  | 'aiMessage'
  | 'eventMetric'
  | 'decision';

const MODELS: Record<ModelKey, Model<any>> = {
  user: UserModel,
  otpVerification: OtpVerificationModel,
  club: ClubModel,
  clubMember: ClubMemberModel,
  team: TeamModel,
  event: EventModel,
  task: TaskModel,
  taskDependency: TaskDependencyModel,
  volunteer: VolunteerModel,
  volunteerSkill: VolunteerSkillModel,
  meeting: MeetingModel,
  meetingActionItem: MeetingActionItemModel,
  risk: RiskModel,
  document: DocumentModel,
  documentChunk: DocumentChunkModel,
  announcement: AnnouncementModel,
  notification: NotificationModel,
  activityLog: ActivityLogModel,
  aiAction: AiActionModel,
  aiConversation: AiConversationModel,
  aiMessage: AiMessageModel,
  eventMetric: EventMetricModel,
  decision: DecisionModel,
};

interface RelationDef {
  target: ModelKey;
  localField: string;
  foreignField: string;
  many: boolean;
}

const RELATIONS: Record<ModelKey, Record<string, RelationDef>> = {
  user: {
    clubsOwned: { target: 'club', localField: 'id', foreignField: 'ownerId', many: true },
    clubMemberships: { target: 'clubMember', localField: 'id', foreignField: 'userId', many: true },
    tasksAssigned: { target: 'task', localField: 'id', foreignField: 'assigneeId', many: true },
    volunteers: { target: 'volunteer', localField: 'id', foreignField: 'userId', many: true },
    notifications: { target: 'notification', localField: 'id', foreignField: 'userId', many: true },
    activityLogs: { target: 'activityLog', localField: 'id', foreignField: 'userId', many: true },
    aiActions: { target: 'aiAction', localField: 'id', foreignField: 'proposedById', many: true },
    aiConversations: { target: 'aiConversation', localField: 'id', foreignField: 'userId', many: true },
  },
  otpVerification: {},
  club: {
    owner: { target: 'user', localField: 'ownerId', foreignField: 'id', many: false },
    members: { target: 'clubMember', localField: 'id', foreignField: 'clubId', many: true },
    teams: { target: 'team', localField: 'id', foreignField: 'clubId', many: true },
    events: { target: 'event', localField: 'id', foreignField: 'clubId', many: true },
    volunteers: { target: 'volunteer', localField: 'id', foreignField: 'clubId', many: true },
    documents: { target: 'document', localField: 'id', foreignField: 'clubId', many: true },
    activityLogs: { target: 'activityLog', localField: 'id', foreignField: 'clubId', many: true },
  },
  clubMember: {
    club: { target: 'club', localField: 'clubId', foreignField: 'id', many: false },
    user: { target: 'user', localField: 'userId', foreignField: 'id', many: false },
  },
  team: {
    club: { target: 'club', localField: 'clubId', foreignField: 'id', many: false },
    tasks: { target: 'task', localField: 'id', foreignField: 'teamId', many: true },
    volunteers: { target: 'volunteer', localField: 'id', foreignField: 'teamId', many: true },
  },
  event: {
    club: { target: 'club', localField: 'clubId', foreignField: 'id', many: false },
    tasks: { target: 'task', localField: 'id', foreignField: 'eventId', many: true },
    meetings: { target: 'meeting', localField: 'id', foreignField: 'eventId', many: true },
    risks: { target: 'risk', localField: 'id', foreignField: 'eventId', many: true },
    documents: { target: 'document', localField: 'id', foreignField: 'eventId', many: true },
    announcements: { target: 'announcement', localField: 'id', foreignField: 'eventId', many: true },
    metrics: { target: 'eventMetric', localField: 'id', foreignField: 'eventId', many: true },
    aiActions: { target: 'aiAction', localField: 'id', foreignField: 'eventId', many: true },
    activityLogs: { target: 'activityLog', localField: 'id', foreignField: 'eventId', many: true },
    volunteers: { target: 'volunteer', localField: 'id', foreignField: 'eventId', many: true },
  },
  task: {
    event: { target: 'event', localField: 'eventId', foreignField: 'id', many: false },
    team: { target: 'team', localField: 'teamId', foreignField: 'id', many: false },
    assignee: { target: 'user', localField: 'assigneeId', foreignField: 'id', many: false },
    dependencies: { target: 'taskDependency', localField: 'id', foreignField: 'taskId', many: true },
    dependedOnBy: { target: 'taskDependency', localField: 'id', foreignField: 'dependsOnTaskId', many: true },
  },
  taskDependency: {
    task: { target: 'task', localField: 'taskId', foreignField: 'id', many: false },
    dependsOn: { target: 'task', localField: 'dependsOnTaskId', foreignField: 'id', many: false },
  },
  volunteer: {
    club: { target: 'club', localField: 'clubId', foreignField: 'id', many: false },
    event: { target: 'event', localField: 'eventId', foreignField: 'id', many: false },
    user: { target: 'user', localField: 'userId', foreignField: 'id', many: false },
    team: { target: 'team', localField: 'teamId', foreignField: 'id', many: false },
    skillRecords: { target: 'volunteerSkill', localField: 'id', foreignField: 'volunteerId', many: true },
  },
  volunteerSkill: {
    volunteer: { target: 'volunteer', localField: 'volunteerId', foreignField: 'id', many: false },
  },
  meeting: {
    event: { target: 'event', localField: 'eventId', foreignField: 'id', many: false },
    actionItems: { target: 'meetingActionItem', localField: 'id', foreignField: 'meetingId', many: true },
  },
  meetingActionItem: {
    meeting: { target: 'meeting', localField: 'meetingId', foreignField: 'id', many: false },
  },
  risk: {
    event: { target: 'event', localField: 'eventId', foreignField: 'id', many: false },
  },
  document: {
    club: { target: 'club', localField: 'clubId', foreignField: 'id', many: false },
    event: { target: 'event', localField: 'eventId', foreignField: 'id', many: false },
    chunks: { target: 'documentChunk', localField: 'id', foreignField: 'documentId', many: true },
  },
  documentChunk: {
    document: { target: 'document', localField: 'documentId', foreignField: 'id', many: false },
  },
  announcement: {
    event: { target: 'event', localField: 'eventId', foreignField: 'id', many: false },
  },
  notification: {
    user: { target: 'user', localField: 'userId', foreignField: 'id', many: false },
  },
  activityLog: {
    club: { target: 'club', localField: 'clubId', foreignField: 'id', many: false },
    event: { target: 'event', localField: 'eventId', foreignField: 'id', many: false },
    user: { target: 'user', localField: 'userId', foreignField: 'id', many: false },
  },
  aiAction: {
    event: { target: 'event', localField: 'eventId', foreignField: 'id', many: false },
    proposedBy: { target: 'user', localField: 'proposedById', foreignField: 'id', many: false },
  },
  aiConversation: {
    user: { target: 'user', localField: 'userId', foreignField: 'id', many: false },
    messages: { target: 'aiMessage', localField: 'id', foreignField: 'conversationId', many: true },
  },
  aiMessage: {
    conversation: { target: 'aiConversation', localField: 'conversationId', foreignField: 'id', many: false },
  },
  eventMetric: {
    event: { target: 'event', localField: 'eventId', foreignField: 'id', many: false },
  },
  decision: {},
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildMongoFilter(where?: Record<string, any>): Record<string, any> {
  if (!where) return {};
  const filter: Record<string, any> = {};

  for (const [key, val] of Object.entries(where)) {
    if (val === undefined) continue;

    if (key === 'OR' && Array.isArray(val)) {
      filter.$or = val.map((item) => buildMongoFilter(item));
      continue;
    }
    if (key === 'AND' && Array.isArray(val)) {
      filter.$and = val.map((item) => buildMongoFilter(item));
      continue;
    }
    // Prisma composite unique selectors
    if (key === 'clubId_userId' && val && typeof val === 'object') {
      filter.clubId = val.clubId;
      filter.userId = val.userId;
      continue;
    }
    if (key === 'taskId_dependsOnTaskId' && val && typeof val === 'object') {
      filter.taskId = val.taskId;
      filter.dependsOnTaskId = val.dependsOnTaskId;
      continue;
    }

    if (val !== null && typeof val === 'object' && !(val instanceof Date) && !Array.isArray(val)) {
      const opObj: Record<string, any> = {};
      if ('in' in val) opObj.$in = val.in;
      if ('notIn' in val) opObj.$nin = val.notIn;
      if ('not' in val) opObj.$ne = val.not;
      if ('gte' in val) opObj.$gte = val.gte;
      if ('lte' in val) opObj.$lte = val.lte;
      if ('gt' in val) opObj.$gt = val.gt;
      if ('lt' in val) opObj.$lt = val.lt;
      if ('contains' in val && typeof val.contains === 'string') {
        opObj.$regex = escapeRegex(val.contains);
        opObj.$options = 'i';
      }
      if ('equals' in val) {
        if (typeof val.equals === 'string') {
          opObj.$regex = `^${escapeRegex(val.equals)}$`;
          opObj.$options = 'i';
        } else {
          opObj.$eq = val.equals;
        }
      }
      if ('startsWith' in val && typeof val.startsWith === 'string') {
        opObj.$regex = `^${escapeRegex(val.startsWith)}`;
        opObj.$options = 'i';
      }
      if ('endsWith' in val && typeof val.endsWith === 'string') {
        opObj.$regex = `${escapeRegex(val.endsWith)}$`;
        opObj.$options = 'i';
      }
      filter[key] = Object.keys(opObj).length > 0 ? opObj : val;
    } else {
      filter[key] = val;
    }
  }

  return filter;
}

function buildMongoSort(orderBy?: any): Record<string, 1 | -1> | undefined {
  if (!orderBy) return undefined;
  const sort: Record<string, 1 | -1> = {};
  const list = Array.isArray(orderBy) ? orderBy : [orderBy];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    for (const [k, dir] of Object.entries(item)) {
      sort[k] = dir === 'desc' || dir === -1 ? -1 : 1;
    }
  }
  return Object.keys(sort).length > 0 ? sort : undefined;
}

function cleanDoc(doc: any): any {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj._id;
  delete obj.__v;
  return obj;
}

function applySelect(row: any, select?: Record<string, any>, relations?: Record<string, RelationDef>): any {
  if (!select || !row) return row;
  const result: Record<string, any> = {};
  for (const [key, enabled] of Object.entries(select)) {
    if (!enabled) continue;
    if (key === '_count' || (relations && relations[key])) {
      result[key] = row[key];
    } else if (key in row) {
      result[key] = row[key];
    }
  }
  return result;
}

async function resolveRelations(
  modelKey: ModelKey,
  rows: any[],
  include?: Record<string, any>,
  select?: Record<string, any>
): Promise<any[]> {
  if (rows.length === 0) return rows;
  const relDefs = RELATIONS[modelKey] || {};

  // Merge include and relation-keys inside select
  const relSpec: Record<string, any> = { ...(include || {}) };
  if (select) {
    for (const [k, v] of Object.entries(select)) {
      if (v && (k === '_count' || relDefs[k])) {
        relSpec[k] = v;
      }
    }
  }

  const results = rows.map((r) => cleanDoc(r));

  for (const [relName, relOpt] of Object.entries(relSpec)) {
    if (!relOpt) continue;

    if (relName === '_count' && typeof relOpt === 'object' && relOpt.select) {
      for (const row of results) {
        const counts: Record<string, number> = {};
        for (const [countField, countEnabled] of Object.entries(relOpt.select)) {
          if (!countEnabled) continue;
          const def = relDefs[countField];
          if (def) {
            const targetModel = MODELS[def.target];
            const parentKeyVal = row[def.localField];
            counts[countField] = parentKeyVal
              ? await targetModel.countDocuments({ [def.foreignField]: parentKeyVal })
              : 0;
          }
        }
        row._count = counts;
      }
      continue;
    }

    const def = relDefs[relName];
    if (!def) continue;

    const targetModel = MODELS[def.target];
    const nestedOpts = typeof relOpt === 'object' ? relOpt : {};

    for (const row of results) {
      const localVal = row[def.localField];
      if (!localVal) {
        row[relName] = def.many ? [] : null;
        continue;
      }

      const queryFilter = {
        ...buildMongoFilter(nestedOpts.where),
        [def.foreignField]: localVal,
      };

      if (def.many) {
        let q = targetModel.find(queryFilter);
        const sort = buildMongoSort(nestedOpts.orderBy);
        if (sort) q = q.sort(sort);
        if (typeof nestedOpts.skip === 'number') q = q.skip(nestedOpts.skip);
        if (typeof nestedOpts.take === 'number') q = q.limit(nestedOpts.take);
        const docs = await q.lean();
        row[relName] = await resolveRelations(def.target, docs, nestedOpts.include, nestedOpts.select);
      } else {
        const doc = await targetModel.findOne(queryFilter).lean();
        if (!doc) {
          row[relName] = null;
        } else {
          const [resolved] = await resolveRelations(def.target, [doc], nestedOpts.include, nestedOpts.select);
          row[relName] = resolved;
        }
      }
    }
  }

  if (select) {
    return results.map((r) => applySelect(r, select, relDefs));
  }
  return results;
}

async function cascadeDeleteByIds(modelKey: ModelKey, ids: string[]): Promise<void> {
  if (ids.length === 0) return;

  if (modelKey === 'club') {
    const events = await EventModel.find({ clubId: { $in: ids } }, { id: 1 }).lean();
    await cascadeDeleteByIds('event', events.map((e) => e.id));
    const volunteers = await VolunteerModel.find({ clubId: { $in: ids } }, { id: 1 }).lean();
    await cascadeDeleteByIds('volunteer', volunteers.map((v) => v.id));
    const docs = await DocumentModel.find({ clubId: { $in: ids } }, { id: 1 }).lean();
    await cascadeDeleteByIds('document', docs.map((d) => d.id));
    await ClubMemberModel.deleteMany({ clubId: { $in: ids } });
    await TeamModel.deleteMany({ clubId: { $in: ids } });
  } else if (modelKey === 'event') {
    const tasks = await TaskModel.find({ eventId: { $in: ids } }, { id: 1 }).lean();
    await cascadeDeleteByIds('task', tasks.map((t) => t.id));
    const meetings = await MeetingModel.find({ eventId: { $in: ids } }, { id: 1 }).lean();
    await cascadeDeleteByIds('meeting', meetings.map((m) => m.id));
    await RiskModel.deleteMany({ eventId: { $in: ids } });
    await AnnouncementModel.deleteMany({ eventId: { $in: ids } });
    await AiActionModel.deleteMany({ eventId: { $in: ids } });
    await EventMetricModel.deleteMany({ eventId: { $in: ids } });
    await DecisionModel.deleteMany({ eventId: { $in: ids } });
    await VolunteerModel.updateMany({ eventId: { $in: ids } }, { $set: { eventId: null } });
  } else if (modelKey === 'task') {
    await TaskDependencyModel.deleteMany({
      $or: [{ taskId: { $in: ids } }, { dependsOnTaskId: { $in: ids } }],
    });
  } else if (modelKey === 'volunteer') {
    await VolunteerSkillModel.deleteMany({ volunteerId: { $in: ids } });
  } else if (modelKey === 'meeting') {
    await MeetingActionItemModel.deleteMany({ meetingId: { $in: ids } });
  } else if (modelKey === 'document') {
    await DocumentChunkModel.deleteMany({ documentId: { $in: ids } });
  } else if (modelKey === 'aiConversation') {
    await AiMessageModel.deleteMany({ conversationId: { $in: ids } });
  } else if (modelKey === 'user') {
    await ClubMemberModel.deleteMany({ userId: { $in: ids } });
    await NotificationModel.deleteMany({ userId: { $in: ids } });
    const convs = await AiConversationModel.find({ userId: { $in: ids } }, { id: 1 }).lean();
    await cascadeDeleteByIds('aiConversation', convs.map((c) => c.id));
  }
}

function createModelDelegate(modelKey: ModelKey) {
  const model = MODELS[modelKey];
  const relDefs = RELATIONS[modelKey] || {};

  return {
    async findUnique(args: { where: any; include?: any; select?: any }) {
      await connectMongoDB();
      const filter = buildMongoFilter(args.where);
      const doc = await model.findOne(filter).lean();
      if (!doc) return null;
      const [resolved] = await resolveRelations(modelKey, [doc], args.include, args.select);
      return resolved;
    },

    async findFirst(args: { where?: any; include?: any; select?: any; orderBy?: any } = {}) {
      await connectMongoDB();
      const filter = buildMongoFilter(args.where);
      let q = model.findOne(filter);
      const sort = buildMongoSort(args.orderBy);
      if (sort) q = q.sort(sort);
      const doc = await q.lean();
      if (!doc) return null;
      const [resolved] = await resolveRelations(modelKey, [doc], args.include, args.select);
      return resolved;
    },

    async findMany(args: { where?: any; include?: any; select?: any; orderBy?: any; take?: number; skip?: number } = {}) {
      await connectMongoDB();
      const filter = buildMongoFilter(args.where);
      let q = model.find(filter);
      const sort = buildMongoSort(args.orderBy);
      if (sort) q = q.sort(sort);
      if (typeof args.skip === 'number') q = q.skip(args.skip);
      if (typeof args.take === 'number') q = q.limit(args.take);
      const docs = await q.lean();
      return resolveRelations(modelKey, docs, args.include, args.select);
    },

    async create(args: { data: Record<string, any>; include?: any; select?: any }) {
      await connectMongoDB();
      const scalarData: Record<string, any> = {};
      const nestedCreates: Array<{ relName: string; def: RelationDef; items: any[] }> = [];

      for (const [k, v] of Object.entries(args.data)) {
        if (v === undefined) continue;
        const def = relDefs[k];
        if (def && v && typeof v === 'object' && 'create' in v) {
          const items = Array.isArray(v.create) ? v.create : [v.create];
          nestedCreates.push({ relName: k, def, items });
        } else {
          scalarData[k] = v;
        }
      }

      const created = await model.create(scalarData);
      const createdObj = cleanDoc(created);

      for (const nested of nestedCreates) {
        const targetModel = MODELS[nested.def.target];
        const parentKey = createdObj[nested.def.localField];
        for (const item of nested.items) {
          await targetModel.create({
            ...item,
            [nested.def.foreignField]: parentKey,
          });
        }
      }

      const [resolved] = await resolveRelations(modelKey, [createdObj], args.include, args.select);
      return resolved;
    },

    async createMany(args: { data: Record<string, any>[] }) {
      await connectMongoDB();
      const docs = await model.insertMany(args.data);
      return { count: docs.length };
    },

    async update(args: { where: any; data: Record<string, any>; include?: any; select?: any }) {
      await connectMongoDB();
      const filter = buildMongoFilter(args.where);
      const updatePayload: Record<string, any> = {};
      const incPayload: Record<string, number> = {};

      for (const [k, v] of Object.entries(args.data)) {
        if (v === undefined) continue;
        if (v && typeof v === 'object' && !(v instanceof Date) && !Array.isArray(v)) {
          if ('increment' in v) {
            incPayload[k] = Number(v.increment);
            continue;
          }
          if ('decrement' in v) {
            incPayload[k] = -Number(v.decrement);
            continue;
          }
        }
        updatePayload[k] = v;
      }

      const updateOps: Record<string, any> = {};
      if (Object.keys(updatePayload).length > 0) updateOps.$set = updatePayload;
      if (Object.keys(incPayload).length > 0) updateOps.$inc = incPayload;

      const updated = await model.findOneAndUpdate(filter, updateOps, { new: true }).lean();
      if (!updated) {
        throw new Error(`Record not found in ${modelKey}`);
      }
      const [resolved] = await resolveRelations(modelKey, [updated], args.include, args.select);
      return resolved;
    },

    async updateMany(args: { where?: any; data: Record<string, any> }) {
      await connectMongoDB();
      const filter = buildMongoFilter(args.where);
      const res = await model.updateMany(filter, { $set: args.data });
      return { count: res.modifiedCount };
    },

    async upsert(args: { where: any; create: Record<string, any>; update: Record<string, any>; include?: any; select?: any }) {
      await connectMongoDB();
      const existing = await this.findUnique({ where: args.where });
      if (existing) {
        return this.update({ where: args.where, data: args.update, include: args.include, select: args.select });
      }
      return this.create({ data: args.create, include: args.include, select: args.select });
    },

    async delete(args: { where: any }) {
      await connectMongoDB();
      const filter = buildMongoFilter(args.where);
      const existing = await model.findOne(filter).lean();
      if (!existing) {
        throw new Error(`Record not found in ${modelKey}`);
      }
      await cascadeDeleteByIds(modelKey, [existing.id]);
      await model.deleteOne({ id: existing.id });
      return cleanDoc(existing);
    },

    async deleteMany(args: { where?: any } = {}) {
      await connectMongoDB();
      const filter = buildMongoFilter(args.where);
      if (Object.keys(filter).length > 0) {
        const docs = await model.find(filter, { id: 1 }).lean();
        await cascadeDeleteByIds(modelKey, docs.map((d) => d.id));
      }
      const res = await model.deleteMany(filter);
      return { count: res.deletedCount };
    },

    async count(args: { where?: any } = {}) {
      await connectMongoDB();
      const filter = buildMongoFilter(args.where);
      return model.countDocuments(filter);
    },
  };
}

export const prisma: any = {
  user: createModelDelegate('user'),
  otpVerification: createModelDelegate('otpVerification'),
  club: createModelDelegate('club'),
  clubMember: createModelDelegate('clubMember'),
  team: createModelDelegate('team'),
  event: createModelDelegate('event'),
  task: createModelDelegate('task'),
  taskDependency: createModelDelegate('taskDependency'),
  volunteer: createModelDelegate('volunteer'),
  volunteerSkill: createModelDelegate('volunteerSkill'),
  meeting: createModelDelegate('meeting'),
  meetingActionItem: createModelDelegate('meetingActionItem'),
  risk: createModelDelegate('risk'),
  document: createModelDelegate('document'),
  documentChunk: createModelDelegate('documentChunk'),
  announcement: createModelDelegate('announcement'),
  notification: createModelDelegate('notification'),
  activityLog: createModelDelegate('activityLog'),
  aiAction: createModelDelegate('aiAction'),
  aiConversation: createModelDelegate('aiConversation'),
  aiMessage: createModelDelegate('aiMessage'),
  eventMetric: createModelDelegate('eventMetric'),
  decision: createModelDelegate('decision'),

  async $transaction<T>(fn: (tx: any) => Promise<T>): Promise<T> {
    await connectMongoDB();
    return fn(prisma);
  },

  async $queryRaw() {
    await pingMongoDB();
    return [{ ok: 1 }];
  },

  async $connect() {
    await connectMongoDB();
  },

  async $disconnect() {
    await mongoose.disconnect();
  },
};

export default prisma;
