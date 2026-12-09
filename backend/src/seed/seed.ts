import bcrypt from 'bcryptjs';
import { prisma } from '../db/prisma.js';

async function seed() {
  console.log('[Seed] Wiping ALL data and creating rich TechFest 2026 seed...');

  // ── Wipe everything ──────────────────────────────────────────────────────
  await prisma.decision.deleteMany();
  await prisma.aiMessage.deleteMany();
  await prisma.aiConversation.deleteMany();
  await prisma.aiAction.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.documentChunk.deleteMany();
  await prisma.document.deleteMany();
  await prisma.meetingActionItem.deleteMany();
  await prisma.meeting.deleteMany();
  await prisma.risk.deleteMany();
  await prisma.taskDependency.deleteMany();
  await prisma.task.deleteMany();
  await prisma.volunteerSkill.deleteMany();
  await prisma.volunteer.deleteMany();
  await prisma.team.deleteMany();
  await prisma.eventMetric.deleteMany();
  await prisma.event.deleteMany();
  await prisma.clubMember.deleteMany();
  await prisma.club.deleteMany();
  await prisma.otpVerification.deleteMany();
  await prisma.user.deleteMany();

  console.log('[Seed] All collections wiped clean.');

  // ── 1. Create Organizer User ──────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('password123', 10);
  const organizer = await prisma.user.create({
    data: {
      name: 'Alex Rivera',
      email: 'alex.rivera@techclub.org',
      mobile: '+1 (555) 234-5678',
      passwordHash,
      role: 'ORGANIZER',
      verifiedEmail: true,
      verifiedMobile: true,
    },
  });
  console.log(`[Seed] Organizer: ${organizer.email}`);

  // ── 2. Create Club ────────────────────────────────────────────────────────
  const club = await prisma.club.create({
    data: {
      name: 'Tech Innovators Club',
      college: 'California Institute of Technology',
      category: 'Technical',
      description: 'Premier student hackathon and engineering organization.',
      joinCode: 'TECH-2026',
      ownerId: organizer.id,
      members: {
        create: { userId: organizer.id, role: 'OWNER' },
      },
    },
  });
  console.log(`[Seed] Club: ${club.name} (${club.joinCode})`);

  // ── 3. Create 6 Teams ─────────────────────────────────────────────────────
  const teamsData = [
    { name: 'Core Leadership', color: '#6366F1', description: 'Overall steering and executive approvals' },
    { name: 'Technical & Platform', color: '#06B6D4', description: 'Hackathon portals, judging app, Wi-Fi & AV' },
    { name: 'Logistics & Venue', color: '#F59E0B', description: 'Auditorium booking, power, seating, signage' },
    { name: 'Sponsorship & Finance', color: '#10B981', description: 'Sponsor deliverables, invoices, prize pool' },
    { name: 'Marketing & Media', color: '#EC4899', description: 'Posters, reels, campus outreach, press' },
    { name: 'Hospitality & Volunteers', color: '#8B5CF6', description: 'Check-in desks, meals, badges, dispatch' },
  ];

  const teams: Record<string, any> = {};
  for (const t of teamsData) {
    const created = await prisma.team.create({
      data: { clubId: club.id, name: t.name, color: t.color, description: t.description },
    });
    teams[t.name] = created;
  }
  console.log(`[Seed] Created ${teamsData.length} teams.`);

  // ── 4. Create Event ───────────────────────────────────────────────────────
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const eventDate = new Date(now + 10 * day);

  const event = await prisma.event.create({
    data: {
      clubId: club.id,
      name: 'TechFest 2026',
      type: 'Hackathon',
      date: eventDate,
      endDate: new Date(now + 12 * day),
      expectedParticipants: 850,
      location: 'Main Innovation Auditorium & Block B',
      budget: 450000,
      status: 'ACTIVE',
      healthScore: 76,
      currentMilestone: 'Sponsor Lock-in & Stage AV Rigging',
      description: '36-hour flagship university hackathon featuring 850 builders, 24 mentors, and hardware + AI tracks.',
    },
  });

  // ── 5. Create 12 Volunteers ───────────────────────────────────────────────
  const volunteersSeed = [
    { name: 'Priya Sharma', email: 'priya.sharma@techclub.org', phone: '+919876543210', team: 'Technical & Platform', skills: ['React', 'Node.js', 'Wi-Fi Networking', 'Live Streaming'], exp: 3.0, rating: 4.9, workload: 'MEDIUM', hours: 10, avail: 'AVAILABLE' },
    { name: 'Rohan Mehta', email: 'rohan.mehta@techclub.org', phone: '+919876543211', team: 'Logistics & Venue', skills: ['Stage Management', 'Audio/Visual', 'Power Backup'], exp: 2.5, rating: 4.7, workload: 'OVERLOADED', hours: 20, avail: 'BUSY' },
    { name: 'Ananya Verma', email: 'ananya.verma@techclub.org', phone: '+919876543212', team: 'Sponsorship & Finance', skills: ['Sponsor Outreach', 'Pitch Decks', 'Budgeting'], exp: 2.0, rating: 4.8, workload: 'LOW', hours: 5, avail: 'AVAILABLE' },
    { name: 'Kabir Nair', email: 'kabir.nair@techclub.org', phone: '+919876543213', team: 'Marketing & Media', skills: ['Figma', 'Video Editing', 'Instagram Reels', 'Copywriting'], exp: 2.0, rating: 4.6, workload: 'MEDIUM', hours: 8, avail: 'AVAILABLE' },
    { name: 'Sneha Kulkarni', email: 'sneha.kulkarni@techclub.org', phone: '+919876543214', team: 'Hospitality & Volunteers', skills: ['Registration Desk', 'QR Check-in', 'Catering Coordination'], exp: 3.5, rating: 4.9, workload: 'HIGH', hours: 15, avail: 'BUSY' },
    { name: 'Arjun Patel', email: 'arjun.patel@techclub.org', phone: '+919876543215', team: 'Technical & Platform', skills: ['DevOps', 'Judging Portal', 'MongoDB', 'TypeScript'], exp: 2.5, rating: 4.8, workload: 'LOW', hours: 6, avail: 'AVAILABLE' },
    { name: 'Meera Iyer', email: 'meera.iyer@techclub.org', phone: '+919876543216', team: 'Core Leadership', skills: ['Dean Approvals', 'Crisis Management', 'Scheduling'], exp: 4.0, rating: 5.0, workload: 'MEDIUM', hours: 11, avail: 'AVAILABLE' },
    { name: 'Devansh Joshi', email: 'devansh.joshi@techclub.org', phone: '+919876543217', team: 'Logistics & Venue', skills: ['Security', 'Crowd Control', 'Signage'], exp: 1.5, rating: 4.4, workload: 'LOW', hours: 4, avail: 'AVAILABLE' },
    { name: 'Ishita Das', email: 'ishita.das@techclub.org', phone: '+919876543218', team: 'Marketing & Media', skills: ['Photography', 'Design Systems', 'Campus Outreach'], exp: 2.0, rating: 4.7, workload: 'LOW', hours: 6, avail: 'AVAILABLE' },
    { name: 'Vikram Rao', email: 'vikram.rao@techclub.org', phone: '+919876543219', team: 'Sponsorship & Finance', skills: ['Vendor Contracts', 'Invoicing', 'Swag Procurement'], exp: 2.0, rating: 4.5, workload: 'MEDIUM', hours: 9, avail: 'AVAILABLE' },
    { name: 'Neha Kapoor', email: 'neha.kapoor@techclub.org', phone: '+919876543220', team: 'Hospitality & Volunteers', skills: ['VIP Hospitality', 'Mentor Escort', 'First Aid'], exp: 2.5, rating: 4.8, workload: 'LOW', hours: 5, avail: 'AVAILABLE' },
    { name: 'Siddharth Roy', email: 'siddharth.roy@techclub.org', phone: '+919876543221', team: 'Technical & Platform', skills: ['Hardware Kits', 'IoT', 'Cloud Credits'], exp: 1.5, rating: 4.6, workload: 'HIGH', hours: 14, avail: 'BUSY' },
  ];

  for (const v of volunteersSeed) {
    await prisma.volunteer.create({
      data: {
        clubId: club.id,
        eventId: event.id,
        teamId: teams[v.team].id,
        name: v.name,
        email: v.email,
        phone: v.phone,
        skills: JSON.stringify(v.skills),
        availability: v.avail,
        experienceYears: v.exp,
        rating: v.rating,
        currentWorkload: v.workload,
        assignedHours: v.hours,
        skillRecords: {
          create: v.skills.map((skillName) => ({ skillName, proficiency: 4 })),
        },
      },
    });
  }

  // ── 6. Create 14 Tasks with Critical Path Dependencies ────────────────────
  const tasksSeed = [
    { key: 'dean', title: 'Secure Dean Office Auditorium Permit', desc: 'Obtain signed clearance for overnight 36-hour auditorium use and fire safety compliance.', team: 'Core Leadership', status: 'DONE', priority: 'CRITICAL', offsetDays: -3, est: 6, act: 6, risk: 'LOW', assigned: true, tags: ['Permit', 'Governance'] },
    { key: 'budget', title: 'Approve Final Prize Pool & Catering Budget', desc: 'Lock ₹4.5L budget breakdown across prizes, meals, AV, and cloud credits.', team: 'Sponsorship & Finance', status: 'DONE', priority: 'HIGH', offsetDays: -2, est: 5, act: 5, risk: 'LOW', assigned: true, tags: ['Finance', 'Budget'] },
    { key: 'portal', title: 'Launch Team Registration & Problem Portal', desc: 'Deploy hackathon registration portal with GitHub team verification and track selection.', team: 'Technical & Platform', status: 'DONE', priority: 'CRITICAL', offsetDays: -1, est: 10, act: 11, risk: 'LOW', assigned: true, tags: ['Web', 'Registration'] },
    { key: 'sponsors', title: 'Finalize Title Sponsor Contract & Booth Specs', desc: 'Collect signed MoU from CloudScale AI and confirm 4 partner booth power drops.', team: 'Sponsorship & Finance', status: 'IN_PROGRESS', priority: 'CRITICAL', offsetDays: 1, est: 8, act: 5, risk: 'HIGH', assigned: true, tags: ['Sponsors', 'Contracts'] },
    { key: 'wifi', title: 'Provision High-Density Wi-Fi Access Points', desc: 'Install 6 dedicated enterprise APs in Auditorium & Block B labs for 850 concurrent devices.', team: 'Technical & Platform', status: 'BLOCKED', priority: 'CRITICAL', offsetDays: 2, est: 12, act: 3, risk: 'CRITICAL', assigned: false, tags: ['Infrastructure', 'Network'] },
    { key: 'av', title: 'Book Stage LED Wall, Mics & Live Stream Rig', desc: 'Confirm AV vendor setup, lapel mics for 8 judges, and YouTube live feed encoder.', team: 'Logistics & Venue', status: 'IN_PROGRESS', priority: 'HIGH', offsetDays: 3, est: 8, act: 4, risk: 'MEDIUM', assigned: true, tags: ['AV', 'Stage'] },
    { key: 'posters', title: 'Publish Final Speaker Lineup & Countdown Reels', desc: 'Design Instagram carousel, campus posters, and keynote teaser reels.', team: 'Marketing & Media', status: 'IN_REVIEW', priority: 'MEDIUM', offsetDays: 3, est: 6, act: 5, risk: 'LOW', assigned: true, tags: ['Social', 'Design'] },
    { key: 'catering', title: 'Lock 36-Hour Midnight Snacks & Meal Vendor', desc: 'Finalize headcount of 900 plates per meal and dietary tags with campus caterer.', team: 'Hospitality & Volunteers', status: 'IN_PROGRESS', priority: 'HIGH', offsetDays: 4, est: 7, act: 3, risk: 'MEDIUM', assigned: true, tags: ['Catering', 'Hospitality'] },
    { key: 'checkin', title: 'Test QR Check-in Kiosks & Badge Printers', desc: 'Stress-test barcode scanner app and thermal badge printers at 4 registration desks.', team: 'Hospitality & Volunteers', status: 'TODO', priority: 'HIGH', offsetDays: 5, est: 6, act: 0, risk: 'MEDIUM', assigned: false, tags: ['Check-in', 'Ops'] },
    { key: 'judging', title: 'Configure AI Track Rubric & Judging Dashboard', desc: 'Import 180 submitted teams, assign 24 mentors/judges, and test scoring weights.', team: 'Technical & Platform', status: 'TODO', priority: 'CRITICAL', offsetDays: 6, est: 9, act: 0, risk: 'HIGH', assigned: true, tags: ['Judging', 'Platform'] },
    { key: 'power', title: 'Run Power Strip & Backup Generator Load Test', desc: 'Deploy 150 heavy-duty surge strips across hackathon tables and verify DG switchover.', team: 'Logistics & Venue', status: 'BLOCKED', priority: 'CRITICAL', offsetDays: 6, est: 8, act: 1, risk: 'CRITICAL', assigned: false, tags: ['Power', 'Safety'] },
    { key: 'swag', title: 'Pack Swag Kits, Lanyards & Mentor Welcome Bags', desc: 'Sort 850 t-shirts by size, stickers, NFC badges, and sponsor flyers.', team: 'Hospitality & Volunteers', status: 'TODO', priority: 'MEDIUM', offsetDays: 7, est: 10, act: 0, risk: 'LOW', assigned: true, tags: ['Swag', 'Badges'] },
    { key: 'briefing', title: 'Conduct All-Hands Volunteer Briefing & Shift Roster', desc: 'Assign 30-hour rotational shift chart across registration, food, and lab marshals.', team: 'Core Leadership', status: 'TODO', priority: 'HIGH', offsetDays: 8, est: 4, act: 0, risk: 'MEDIUM', assigned: true, tags: ['Volunteers', 'Shifts'] },
    { key: 'rehearsal', title: 'Opening Ceremony Dry Run & Check-in Readiness', desc: 'Full walkthrough of stage cue sheet, Wi-Fi failover, and registration gates.', team: 'Core Leadership', status: 'TODO', priority: 'CRITICAL', offsetDays: 9, est: 5, act: 0, risk: 'MEDIUM', assigned: true, tags: ['Launch', 'Dry Run'] },
  ];

  const createdTasks: Record<string, any> = {};
  for (const t of tasksSeed) {
    const created = await prisma.task.create({
      data: {
        eventId: event.id,
        teamId: teams[t.team].id,
        title: t.title,
        description: t.desc,
        status: t.status,
        priority: t.priority,
        assigneeId: t.assigned ? organizer.id : null,
        deadline: new Date(now + t.offsetDays * day),
        estimatedHours: t.est,
        actualHours: t.act,
        riskLevel: t.risk,
        tags: JSON.stringify(t.tags),
        completedAt: t.status === 'DONE' ? new Date(now - 1 * day) : null,
      },
    });
    createdTasks[t.key] = created;
  }

  // Create DAG dependencies for Digital Twin & Critical Path
  const deps: Array<[string, string]> = [
    ['wifi', 'dean'],
    ['av', 'dean'],
    ['power', 'dean'],
    ['sponsors', 'budget'],
    ['catering', 'budget'],
    ['swag', 'sponsors'],
    ['judging', 'portal'],
    ['checkin', 'portal'],
    ['briefing', 'checkin'],
    ['rehearsal', 'av'],
    ['rehearsal', 'wifi'],
    ['rehearsal', 'power'],
  ];

  for (const [taskKey, prereqKey] of deps) {
    await prisma.taskDependency.create({
      data: {
        taskId: createdTasks[taskKey].id,
        dependsOnTaskId: createdTasks[prereqKey].id,
        type: 'FINISH_TO_START',
      },
    });
  }

  // ── 7. Create 6 Risks ─────────────────────────────────────────────────────
  const risksSeed = [
    {
      title: 'High-Density Wi-Fi Bandwidth Bottleneck in Block B',
      description: '850 participants running Docker builds and AI API calls simultaneously could saturate existing campus VLAN.',
      category: 'TECHNICAL',
      severity: 'CRITICAL',
      status: 'IDENTIFIED',
      impactAnalysis: 'Blocks team demos, judging portal submissions, and live stream.',
      mitigationPlan: 'Deploy 6 dedicated UniFi 6E access points on isolated 10Gbps uplink before Day -2.',
      affectedTasks: [createdTasks.wifi.id, createdTasks.judging.id, createdTasks.rehearsal.id],
    },
    {
      title: 'Power Distribution Overload in Overnight Hacking Hall',
      description: 'Extension strip setup is blocked pending electrical safety inspection for 300+ laptops.',
      category: 'VENUE',
      severity: 'CRITICAL',
      status: 'MITIGATING',
      impactAnalysis: 'Could trip auditorium breakers during midnight sprint.',
      mitigationPlan: 'Split load across 3 separate 3-phase distribution panels with campus electrician standby.',
      affectedTasks: [createdTasks.power.id, createdTasks.rehearsal.id],
    },
    {
      title: 'Title Sponsor Invoice Clearance Delay',
      description: 'CloudScale AI legal team requested revised indemnity clause on ₹1.5L sponsorship MoU.',
      category: 'SPONSOR',
      severity: 'HIGH',
      status: 'MITIGATING',
      impactAnalysis: 'Delays swag printing and booth branding fabrication.',
      mitigationPlan: 'Escalate revised MoU to Faculty Advisor for same-day e-signature.',
      affectedTasks: [createdTasks.sponsors.id, createdTasks.swag.id],
    },
    {
      title: 'Volunteer Shift Overload on Logistics Lead',
      description: 'Rohan Mehta is currently mapped to 20h across AV, power, and stage setup.',
      category: 'VOLUNTEER',
      severity: 'HIGH',
      status: 'IDENTIFIED',
      impactAnalysis: 'High burnout risk during opening ceremony setup.',
      mitigationPlan: 'Reallocate 2 low-workload Logistics volunteers (Devansh, Vikram) to power & signage.',
      affectedTasks: [createdTasks.av.id, createdTasks.power.id],
    },
    {
      title: 'Late-Night Catering Buffer for Walk-in Mentors',
      description: '24 industry mentors and judges confirmed overnight stays, increasing midnight meal count.',
      category: 'BUDGET',
      severity: 'MEDIUM',
      status: 'IDENTIFIED',
      impactAnalysis: 'Potential 8% food shortfall at 1:00 AM meal slot.',
      mitigationPlan: 'Add 60-plate contingency buffer to catering PO.',
      affectedTasks: [createdTasks.catering.id],
    },
    {
      title: 'Dean Office Auditorium Noise Clearance',
      description: 'After-hours acoustics approval for opening keynote and DJ break.',
      category: 'VENUE',
      severity: 'LOW',
      status: 'RESOLVED',
      impactAnalysis: 'Sound restrictions after 10 PM.',
      mitigationPlan: 'Signed permit archived in Club Brain.',
      affectedTasks: [createdTasks.dean.id],
    },
  ];

  for (const r of risksSeed) {
    await prisma.risk.create({
      data: {
        eventId: event.id,
        title: r.title,
        description: r.description,
        category: r.category,
        severity: r.severity,
        status: r.status,
        impactAnalysis: r.impactAnalysis,
        mitigationPlan: r.mitigationPlan,
        affectedTasks: JSON.stringify(r.affectedTasks),
      },
    });
  }

  // ── 8. Create 3 Meetings & Decisions ──────────────────────────────────────
  const m1 = await prisma.meeting.create({
    data: {
      eventId: event.id,
      title: 'Core Ops & Infrastructure Readiness Sync',
      date: new Date(now - 2 * day),
      location: 'Innovation Lab 204 / Zoom',
      transcript:
        'Alex: Dean permit is signed and registration portal hit 720 signups.\n' +
        'Priya: We urgently need campus IT to unlock 6 dedicated Wi-Fi access points for Block B before Thursday.\n' +
        'Rohan: Electrical load test for 150 surge strips is still blocked waiting on maintenance clearance.\n' +
        'Ananya: CloudScale AI confirmed ₹1.5L title sponsorship pending booth layout approval.\n' +
        'Sneha: QR check-in kiosks need stress testing with 4 tablets by Tuesday.',
      summary: JSON.stringify({
        summary: 'Dean clearance and registration portal are complete. Critical bottlenecks identified in Block B Wi-Fi AP provisioning and electrical load testing; sponsor booth specs and QR check-in testing assigned.',
        decisions: [
          { decision: 'Cap total hackathon participants at 850 across 215 teams', status: 'CONFIRMED', category: 'SCHEDULE' },
          { decision: 'Allocate ₹45,000 reserve from sponsor surplus for dedicated 6E Wi-Fi APs', status: 'CONFIRMED', category: 'BUDGET' },
        ],
      }),
      processedAt: new Date(now - 2 * day),
      actionItems: {
        create: [
          {
            rawText: 'Priya: Unlock 6 dedicated Wi-Fi access points for Block B before Thursday',
            extractedTitle: 'Provision 6 Dedicated Wi-Fi APs for Block B',
            suggestedOwner: 'Priya Sharma',
            suggestedDeadline: new Date(now + 2 * day),
            suggestedPriority: 'CRITICAL',
            suggestedTeam: 'Technical & Platform',
            convertedTaskId: createdTasks.wifi.id,
          },
          {
            rawText: 'Rohan: Complete electrical load test for 150 surge strips',
            extractedTitle: 'Run Surge Strip & Backup Generator Load Test',
            suggestedOwner: 'Rohan Mehta',
            suggestedDeadline: new Date(now + 4 * day),
            suggestedPriority: 'CRITICAL',
            suggestedTeam: 'Logistics & Venue',
            convertedTaskId: createdTasks.power.id,
          },
          {
            rawText: 'Sneha: Stress-test QR check-in kiosks with 4 tablets',
            extractedTitle: 'Stress-test QR Check-in Kiosks & Badge Printers',
            suggestedOwner: 'Sneha Kulkarni',
            suggestedDeadline: new Date(now + 5 * day),
            suggestedPriority: 'HIGH',
            suggestedTeam: 'Hospitality & Volunteers',
            convertedTaskId: createdTasks.checkin.id,
          },
        ],
      },
    },
  });

  await prisma.meeting.create({
    data: {
      eventId: event.id,
      title: 'Sponsorship, Media & Judging Rubric Alignment',
      date: new Date(now - 1 * day),
      location: 'Club Room 102',
      transcript:
        'Ananya: CloudScale AI wants 2 keynote slots and 4 mentor seats.\n' +
        'Arjun: Judging dashboard rubric weights set to 35% Innovation, 30% Technical Execution, 20% Impact, 15% Demo.\n' +
        'Kabir: Countdown reels and speaker spotlight posters ready for review.',
      summary: JSON.stringify({
        summary: 'Aligned judging rubric weights and sponsor keynote deliverables; marketing countdown assets entering final review.',
      }),
      processedAt: new Date(now - 1 * day),
      actionItems: {
        create: [
          {
            rawText: 'Arjun: Finalize judging rubric weights and import 180 teams',
            extractedTitle: 'Configure AI Track Rubric & Judging Dashboard',
            suggestedOwner: 'Arjun Patel',
            suggestedDeadline: new Date(now + 6 * day),
            suggestedPriority: 'CRITICAL',
            suggestedTeam: 'Technical & Platform',
            convertedTaskId: createdTasks.judging.id,
          },
          {
            rawText: 'Kabir: Publish speaker spotlight and countdown reels',
            extractedTitle: 'Publish Final Speaker Lineup & Countdown Reels',
            suggestedOwner: 'Kabir Nair',
            suggestedDeadline: new Date(now + 3 * day),
            suggestedPriority: 'MEDIUM',
            suggestedTeam: 'Marketing & Media',
            convertedTaskId: createdTasks.posters.id,
          },
        ],
      },
    },
  });

  // Decisions collection records
  const decisionsSeed = [
    { meetingId: m1.id, decision: 'Cap hackathon capacity at 850 participants (215 teams max)', status: 'CONFIRMED', category: 'SCHEDULE', rationale: 'Matches auditorium seating and catering capacity.' },
    { meetingId: m1.id, decision: 'Reserve ₹45,000 contingency for dedicated Wi-Fi 6E access points', status: 'CONFIRMED', category: 'BUDGET', rationale: 'Prevents network saturation during AI track demos.' },
    { meetingId: null, decision: 'Adopt 4-criteria judging rubric (35/30/20/15 split)', status: 'CONFIRMED', category: 'GENERAL', rationale: 'Approved by faculty panel and CloudScale AI mentors.' },
    { meetingId: null, decision: 'Run 24-hour volunteer shift rotation in 6-hour blocks', status: 'PROPOSED', category: 'GENERAL', rationale: 'Reduces overnight volunteer burnout.' },
  ];
  for (const d of decisionsSeed) {
    await prisma.decision.create({
      data: { eventId: event.id, ...d },
    });
  }

  // ── 9. Create 5 Club Brain Documents & Chunks ─────────────────────────────
  const docsSeed = [
    {
      title: 'TechFest 2026 Master Budget & Sponsor Ledger',
      fileType: 'PDF',
      category: 'BUDGET',
      fileSize: 245760,
      summary: 'Total approved budget ₹4,50,000: Prizes ₹1,80,000, Catering ₹1,25,000, AV & Stage ₹65,000, Swag ₹45,000, Infra/Wi-Fi Contingency ₹35,000.',
      content: 'TechFest 2026 Master Budget: Total ₹4,50,000. Title Sponsor CloudScale AI contributes ₹1,50,000, Gold Sponsors ₹1,50,000, College Student Council Grant ₹1,50,000. Allocations: First Prize ₹80,000, Second Prize ₹50,000, Track Prizes ₹50,000, 36-hour Catering (5 meals + midnight snacks for 850 hackers + 50 crew) ₹1,25,000, LED Wall & AV Rigging ₹65,000, T-Shirts & NFC Badges ₹45,000, Wi-Fi & Power Contingency ₹35,000.',
    },
    {
      title: 'TechFest 2025 Post-Mortem & Lessons Learned',
      fileType: 'PDF',
      category: 'REPORT',
      fileSize: 184320,
      summary: 'Last year 620 hackers attended. Key friction: Wi-Fi congestion at 2 AM and 18-minute check-in queues before QR batching.',
      content: 'TechFest 2025 Retrospective: 620 participants, 148 projects submitted. What went well: Sponsor mentor hours scored 4.8/5 satisfaction. What caused friction: 1) Shared campus Wi-Fi dropped under load during final 4 hours — recommendation: deploy dedicated 6E APs on isolated VLAN. 2) Manual check-in took 18 minutes at peak — recommendation: pre-generate QR passes and run 4 parallel badge printers. 3) Electrical permits must be cleared 5 days prior.',
    },
    {
      title: '36-Hour Run-of-Show & Stage Cue Schedule',
      fileType: 'PDF',
      category: 'SCHEDULE',
      fileSize: 132096,
      summary: 'Day 1 check-in 08:30 AM, Opening Keynote 10:00 AM, Hacking starts 11:00 AM, Midnight Mentor Checkpoint, Day 2 Submission 05:00 PM, Finals 07:00 PM.',
      content: 'Run-of-Show Schedule: 08:30 AM Registration & Swag Pickup; 10:00 AM Opening Ceremony & Sponsor Problem Statements; 11:00 AM Hacking Begins; 01:30 PM Lunch; 06:00 PM Mentor Round 1; 11:30 PM Midnight Energy & Pizza Drop; Day 2 08:00 AM Breakfast; 02:00 PM Mentor Round 2; 05:00 PM Devpost/Portal Freeze; 05:30 PM Expo & Top 12 Judging; 07:30 PM Closing Awards.',
    },
    {
      title: 'Campus Safety, Power & Fire Clearance Guidelines',
      fileType: 'DOCX',
      category: 'GUIDELINE',
      fileSize: 98304,
      summary: 'Mandatory 3-phase load balancing, clear emergency exits, security ID check after 10 PM, and on-call campus medical kit.',
      content: 'Campus Safety & Auditorium Guidelines: Maximum 900 occupants in Innovation Auditorium. Maintain 2m clearance on all fire aisles. All extension strips must have surge protection and load under 1500W per circuit. Overnight participants must wear NFC wristbands after 10:00 PM. Campus ambulance and first-aid volunteer stationed at Desk A.',
    },
    {
      title: 'CloudScale AI Title Sponsorship Agreement Draft',
      fileType: 'PDF',
      category: 'CONTRACT',
      fileSize: 215040,
      summary: '₹1,50,000 Title Sponsor package including 15-min opening keynote, AI Track naming rights, 2 prime booths, and resume book access.',
      content: 'CloudScale AI Sponsorship Contract: Contribution ₹1,50,000 payable in two tranches. Deliverables: Title branding on main stage LED and shirts, 15-minute keynote slot, 4 judge/mentor seats, opt-in participant resume book, and 2 booth spaces with dedicated 15A power.',
    },
  ];

  for (const doc of docsSeed) {
    await prisma.document.create({
      data: {
        clubId: club.id,
        eventId: event.id,
        title: doc.title,
        fileUrl: `/uploads/${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${doc.fileType.toLowerCase()}`,
        fileType: doc.fileType,
        fileSize: doc.fileSize,
        category: doc.category,
        summary: doc.summary,
        content: doc.content,
        chunks: {
          create: [{ content: doc.content, pageNumber: 1 }],
        },
      },
    });
  }

  // ── 10. Create 5 Multi-Channel Announcements ──────────────────────────────
  const announcementsSeed = [
    {
      title: 'TechFest 2026 Registration Closing in 48 Hours!',
      channel: 'INSTAGRAM',
      targetAudience: 'PARTICIPANTS',
      status: 'SENT',
      content: '850 builders, 36 hours, ₹1.8L+ prize pool! Final 40 team slots remaining for TechFest 2026. Lock your squad on the portal before Friday midnight.',
      sentAt: new Date(now - 1 * day),
    },
    {
      title: 'All-Hands Volunteer Shift & Tech Check Briefing',
      channel: 'WHATSAPP',
      targetAudience: 'VOLUNTEERS',
      status: 'SENT',
      content: 'Hey TechFest Crew! Mandatory dry-run & shift handover tomorrow at 5:00 PM in Innovation Auditorium. Check your assigned zone & bring your volunteer ID.',
      sentAt: new Date(now - 12 * 60 * 60 * 1000),
    },
    {
      title: 'Mentor & Judge Welcome Pack + Rubric Access',
      channel: 'EMAIL',
      targetAudience: 'SPONSORS',
      status: 'SCHEDULED',
      content: 'Dear Mentors & Judges, thank you for joining TechFest 2026! Attached is your parking pass, schedule, and judging portal credentials.',
      scheduledFor: new Date(now + 2 * day),
    },
    {
      title: 'Auditorium Entry, Wi-Fi Credentials & Power Rules',
      channel: 'NOTICE',
      targetAudience: 'ALL',
      status: 'DRAFT',
      content: 'Notice: All teams must complete QR check-in by 9:30 AM. Use SSID TechFest-6E for high-speed repo pulls and bring 3-pin laptop adapters.',
    },
    {
      title: 'Midnight Snack & Hardware Kit Desk Opening',
      channel: 'WHATSAPP',
      targetAudience: 'PARTICIPANTS',
      status: 'DRAFT',
      content: 'Fuel up! Midnight pizza & cold brew bar opens at Block B Atrium at 11:30 PM. Hardware IoT kits available at Tech Desk 2.',
    },
  ];

  for (const a of announcementsSeed) {
    await prisma.announcement.create({
      data: {
        eventId: event.id,
        title: a.title,
        channel: a.channel,
        targetAudience: a.targetAudience,
        status: a.status,
        content: a.content,
        sentAt: a.sentAt || null,
        scheduledFor: a.scheduledFor || null,
      },
    });
  }

  // ── 11. Notifications, EventMetrics & ActivityLogs ────────────────────────
  const notificationsSeed = [
    { category: 'RISK', title: 'Critical Risk: Block B Wi-Fi Provisioning', message: '6 dedicated 6E access points are still blocked pending IT approval.', actionUrl: '/risks' },
    { category: 'WAR_ROOM', title: 'Volunteer Overload Alert', message: 'Rohan Mehta is assigned 20h across Logistics & AV. Reallocation recommended.', actionUrl: '/war-room' },
    { category: 'MEETING', title: 'Meeting Sync Processed', message: '5 action items and 2 confirmed decisions extracted from Core Ops Sync.', actionUrl: '/meetings' },
    { category: 'TASK', title: '3 Critical Tasks Unassigned', message: 'Wi-Fi APs, Surge Strip Load Test, and QR Kiosk testing need owners.', actionUrl: '/volunteers' },
  ];
  for (const n of notificationsSeed) {
    await prisma.notification.create({
      data: {
        userId: organizer.id,
        eventId: event.id,
        category: n.category,
        title: n.title,
        message: n.message,
        read: false,
        actionUrl: n.actionUrl,
      },
    });
  }

  for (let i = 5; i >= 0; i--) {
    await prisma.eventMetric.create({
      data: {
        eventId: event.id,
        timestamp: new Date(now - i * day),
        healthScore: 70 + (5 - i),
        completedTasks: Math.min(3, Math.floor((5 - i) / 2)),
        totalTasks: tasksSeed.length,
        criticalRisks: 2,
        activeVolunteers: volunteersSeed.length,
      },
    });
  }

  await prisma.activityLog.create({
    data: {
      clubId: club.id,
      eventId: event.id,
      userId: organizer.id,
      action: 'SEEDED_WORKSPACE',
      entityType: 'EVENT',
      entityId: event.id,
      details: JSON.stringify({ tasks: tasksSeed.length, volunteers: volunteersSeed.length, risks: risksSeed.length }),
    },
  });

  console.log(`
======================================================
  FULL TECHFEST 2026 MONGODB SEED COMPLETE
------------------------------------------------------
  Login: alex.rivera@techclub.org
  Password: password123
  Club: Tech Innovators Club (TECH-2026)
  Event: TechFest 2026
  Tasks: ${tasksSeed.length} (${deps.length} dependencies)
  Volunteers: ${volunteersSeed.length}
  Risks: ${risksSeed.length}
  Meetings: 2 | Decisions: ${decisionsSeed.length}
  Documents: ${docsSeed.length} | Announcements: ${announcementsSeed.length}
======================================================
  `);
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
