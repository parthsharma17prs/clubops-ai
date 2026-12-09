import mongoose, { Schema, Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const baseOptions = {
  versionKey: false,
  toJSON: {
    virtuals: true,
    transform: (_doc: any, ret: any) => {
      delete ret._id;
      return ret;
    },
  },
  toObject: {
    virtuals: true,
    transform: (_doc: any, ret: any) => {
      delete ret._id;
      return ret;
    },
  },
};

function idField() {
  return { type: String, default: () => uuidv4(), unique: true, index: true };
}

// 1. User
const UserSchema = new Schema<any>(
  {
    id: idField(),
    clerkId: { type: String, default: null, index: true, sparse: true },
    authProvider: { type: String, default: 'LOCAL' }, // LOCAL, CLERK, GOOGLE
    email: { type: String, required: true, unique: true, index: true },
    mobile: { type: String, default: null, sparse: true, index: true },
    passwordHash: { type: String, default: null },
    name: { type: String, required: true },
    avatar: { type: String, default: null },
    role: { type: String, default: 'ORGANIZER' },
    verifiedEmail: { type: Boolean, default: false },
    verifiedMobile: { type: Boolean, default: false },
  },
  { ...baseOptions, timestamps: true, collection: 'users' }
);

// 2. OtpVerification
const OtpVerificationSchema = new Schema<any>(
  {
    id: idField(),
    identifier: { type: String, required: true, index: true },
    hashedCode: { type: String, required: true },
    type: { type: String, required: true, index: true },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
    verifiedAt: { type: Date, default: null },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'otp_verifications' }
);
OtpVerificationSchema.index({ identifier: 1, type: 1 });

// 3. Club
const ClubSchema = new Schema<any>(
  {
    id: idField(),
    name: { type: String, required: true },
    college: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, default: null },
    logo: { type: String, default: null },
    joinCode: { type: String, required: true, unique: true, index: true },
    ownerId: { type: String, required: true, index: true },
  },
  { ...baseOptions, timestamps: true, collection: 'clubs' }
);

// 4. ClubMember
const ClubMemberSchema = new Schema<any>(
  {
    id: idField(),
    clubId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    role: { type: String, default: 'MEMBER' },
    joinedAt: { type: Date, default: Date.now },
  },
  { ...baseOptions, collection: 'club_members' }
);
ClubMemberSchema.index({ clubId: 1, userId: 1 }, { unique: true });

// 5. Team
const TeamSchema = new Schema<any>(
  {
    id: idField(),
    clubId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    color: { type: String, default: '#6366F1' },
    description: { type: String, default: null },
    leadId: { type: String, default: null },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'teams' }
);

// 6. Event
const EventSchema = new Schema<any>(
  {
    id: idField(),
    clubId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    type: { type: String, required: true },
    date: { type: Date, required: true },
    endDate: { type: Date, default: null },
    expectedParticipants: { type: Number, default: 500 },
    location: { type: String, required: true },
    budget: { type: Number, default: 0 },
    status: { type: String, default: 'PLANNING', index: true },
    healthScore: { type: Number, default: 85 },
    currentMilestone: { type: String, default: null },
    description: { type: String, default: null },
  },
  { ...baseOptions, timestamps: true, collection: 'events' }
);

// 7. Task
const TaskSchema = new Schema<any>(
  {
    id: idField(),
    eventId: { type: String, required: true, index: true },
    teamId: { type: String, default: null, index: true },
    title: { type: String, required: true },
    description: { type: String, default: null },
    status: { type: String, default: 'TODO', index: true },
    priority: { type: String, default: 'MEDIUM', index: true },
    assigneeId: { type: String, default: null, index: true },
    deadline: { type: Date, required: true, index: true },
    estimatedHours: { type: Number, default: 4 },
    actualHours: { type: Number, default: 0 },
    riskLevel: { type: String, default: 'LOW' },
    tags: { type: String, default: null },
    completedAt: { type: Date, default: null },
  },
  { ...baseOptions, timestamps: true, collection: 'tasks' }
);

// 8. TaskDependency
const TaskDependencySchema = new Schema<any>(
  {
    id: idField(),
    taskId: { type: String, required: true, index: true },
    dependsOnTaskId: { type: String, required: true, index: true },
    type: { type: String, default: 'FINISH_TO_START' },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'task_dependencies' }
);
TaskDependencySchema.index({ taskId: 1, dependsOnTaskId: 1 }, { unique: true });

// 9. Volunteer
const VolunteerSchema = new Schema<any>(
  {
    id: idField(),
    clubId: { type: String, required: true, index: true },
    eventId: { type: String, default: null, index: true },
    userId: { type: String, default: null },
    teamId: { type: String, default: null, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: null },
    skills: { type: String, default: null },
    availability: { type: String, default: 'AVAILABLE', index: true },
    experienceYears: { type: Number, default: 1.0 },
    rating: { type: Number, default: 4.5 },
    currentWorkload: { type: String, default: 'LOW', index: true },
    assignedHours: { type: Number, default: 0 },
  },
  { ...baseOptions, timestamps: true, collection: 'volunteers' }
);

// 10. VolunteerSkill
const VolunteerSkillSchema = new Schema<any>(
  {
    id: idField(),
    volunteerId: { type: String, required: true, index: true },
    skillName: { type: String, required: true, index: true },
    proficiency: { type: Number, default: 3 },
  },
  { ...baseOptions, collection: 'volunteer_skills' }
);

// 11. Meeting
const MeetingSchema = new Schema<any>(
  {
    id: idField(),
    eventId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    date: { type: Date, default: Date.now },
    location: { type: String, default: null },
    transcript: { type: String, required: true },
    summary: { type: String, default: null },
    processedAt: { type: Date, default: null },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'meetings' }
);

// 12. MeetingActionItem
const MeetingActionItemSchema = new Schema<any>(
  {
    id: idField(),
    meetingId: { type: String, required: true, index: true },
    rawText: { type: String, required: true },
    extractedTitle: { type: String, required: true },
    suggestedOwner: { type: String, default: null },
    suggestedDeadline: { type: Date, default: null },
    suggestedPriority: { type: String, default: 'MEDIUM' },
    suggestedTeam: { type: String, default: null },
    convertedTaskId: { type: String, default: null },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'meeting_action_items' }
);

// 13. Risk
const RiskSchema = new Schema<any>(
  {
    id: idField(),
    eventId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    severity: { type: String, default: 'MEDIUM', index: true },
    status: { type: String, default: 'IDENTIFIED', index: true },
    impactAnalysis: { type: String, default: null },
    mitigationPlan: { type: String, default: null },
    affectedTasks: { type: String, default: null },
  },
  { ...baseOptions, timestamps: true, collection: 'risks' }
);

// 14. Document
const DocumentSchema = new Schema<any>(
  {
    id: idField(),
    clubId: { type: String, required: true, index: true },
    eventId: { type: String, default: null, index: true },
    title: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    category: { type: String, required: true, index: true },
    summary: { type: String, default: null },
    content: { type: String, default: null },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'documents' }
);

// 15. DocumentChunk
const DocumentChunkSchema = new Schema<any>(
  {
    id: idField(),
    documentId: { type: String, required: true, index: true },
    content: { type: String, required: true },
    pageNumber: { type: Number, default: 1 },
  },
  { ...baseOptions, collection: 'document_chunks' }
);

// 16. Announcement
const AnnouncementSchema = new Schema<any>(
  {
    id: idField(),
    eventId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    channel: { type: String, required: true, index: true },
    content: { type: String, required: true },
    targetAudience: { type: String, default: 'ALL' },
    status: { type: String, default: 'DRAFT' },
    scheduledFor: { type: Date, default: null },
    sentAt: { type: Date, default: null },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'announcements' }
);

// 17. Notification
const NotificationSchema = new Schema<any>(
  {
    id: idField(),
    userId: { type: String, required: true, index: true },
    eventId: { type: String, default: null },
    category: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false, index: true },
    actionUrl: { type: String, default: null },
    metadata: { type: String, default: null },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'notifications' }
);

// 18. ActivityLog
const ActivityLogSchema = new Schema<any>(
  {
    id: idField(),
    clubId: { type: String, default: null, index: true },
    eventId: { type: String, default: null, index: true },
    userId: { type: String, default: null },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: String, default: null },
    details: { type: String, default: null },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'activity_logs' }
);

// 19. AiAction
const AiActionSchema = new Schema<any>(
  {
    id: idField(),
    eventId: { type: String, required: true, index: true },
    proposedById: { type: String, default: null },
    actionType: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    payload: { type: String, required: true },
    status: { type: String, default: 'PENDING', index: true },
    executedAt: { type: Date, default: null },
    auditLog: { type: String, default: null },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'ai_actions' }
);

// 20. AiConversation
const AiConversationSchema = new Schema<any>(
  {
    id: idField(),
    userId: { type: String, required: true, index: true },
    eventId: { type: String, default: null },
    title: { type: String, default: 'Copilot Session' },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'ai_conversations' }
);

// 21. AiMessage
const AiMessageSchema = new Schema<any>(
  {
    id: idField(),
    conversationId: { type: String, required: true, index: true },
    sender: { type: String, required: true },
    content: { type: String, required: true },
    actionPayload: { type: String, default: null },
  },
  { ...baseOptions, timestamps: { createdAt: true, updatedAt: false }, collection: 'ai_messages' }
);

// 22. EventMetric
const EventMetricSchema = new Schema<any>(
  {
    id: idField(),
    eventId: { type: String, required: true, index: true },
    timestamp: { type: Date, default: Date.now, index: true },
    healthScore: { type: Number, required: true },
    completedTasks: { type: Number, required: true },
    totalTasks: { type: Number, required: true },
    criticalRisks: { type: Number, required: true },
    activeVolunteers: { type: Number, required: true },
  },
  { ...baseOptions, collection: 'event_metrics' }
);

// 23. Decision
const DecisionSchema = new Schema<any>(
  {
    id: idField(),
    eventId: { type: String, required: true, index: true },
    meetingId: { type: String, default: null },
    decision: { type: String, required: true },
    status: { type: String, default: 'CONFIRMED' },
    category: { type: String, default: 'GENERAL' },
    rationale: { type: String, default: null },
  },
  { ...baseOptions, timestamps: true, collection: 'decisions' }
);

function getModel<T = any>(name: string, schema: Schema<any>): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}

export const UserModel = getModel('User', UserSchema);
export const OtpVerificationModel = getModel('OtpVerification', OtpVerificationSchema);
export const ClubModel = getModel('Club', ClubSchema);
export const ClubMemberModel = getModel('ClubMember', ClubMemberSchema);
export const TeamModel = getModel('Team', TeamSchema);
export const EventModel = getModel('Event', EventSchema);
export const TaskModel = getModel('Task', TaskSchema);
export const TaskDependencyModel = getModel('TaskDependency', TaskDependencySchema);
export const VolunteerModel = getModel('Volunteer', VolunteerSchema);
export const VolunteerSkillModel = getModel('VolunteerSkill', VolunteerSkillSchema);
export const MeetingModel = getModel('Meeting', MeetingSchema);
export const MeetingActionItemModel = getModel('MeetingActionItem', MeetingActionItemSchema);
export const RiskModel = getModel('Risk', RiskSchema);
export const DocumentModel = getModel('Document', DocumentSchema);
export const DocumentChunkModel = getModel('DocumentChunk', DocumentChunkSchema);
export const AnnouncementModel = getModel('Announcement', AnnouncementSchema);
export const NotificationModel = getModel('Notification', NotificationSchema);
export const ActivityLogModel = getModel('ActivityLog', ActivityLogSchema);
export const AiActionModel = getModel('AiAction', AiActionSchema);
export const AiConversationModel = getModel('AiConversation', AiConversationSchema);
export const AiMessageModel = getModel('AiMessage', AiMessageSchema);
export const EventMetricModel = getModel('EventMetric', EventMetricSchema);
export const DecisionModel = getModel('Decision', DecisionSchema);

export interface VolunteerRecord {
  id: string;
  clubId: string;
  eventId?: string | null;
  userId?: string | null;
  teamId?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  skills?: string | null;
  availability: string;
  experienceYears: number;
  rating: number;
  currentWorkload: string;
  assignedHours: number;
  createdAt: Date;
  updatedAt: Date;
}
