import { Report } from '../models/Report.js';
import { Incident } from '../models/Incident.js';

async function answerCitizen(message, user) {
  const q = message.toLowerCase();

  if (q.includes('status') || q.includes('my report') || q.includes('track')) {
    const reports = await Report.find({ citizenId: user._id })
      .sort({ submittedAt: -1 })
      .limit(3)
      .select('reportId category status location submittedAt');

    if (reports.length === 0) {
      return {
        reply: 'Database fact: You have not submitted any reports yet. Go to "Report an Issue" to create your first report.',
        citations: [],
      };
    }

    const summary = reports
      .map((r) => `${r.reportId} (${r.category} at ${r.location}): ${r.status}`)
      .join('; ');

    return {
      reply: `Database fact — your latest reports: ${summary}.`,
      citations: reports.map((r) => r.reportId),
    };
  }

  if (q.includes('pothole') || q.includes('report') || q.includes('category')) {
    return {
      reply:
        'Guidance: Open "Report an Issue", upload a clear daytime photo, confirm the GPS pin, and choose the closest category (e.g. Pothole / Road Damage, Broken Streetlight, or Garbage Accumulation).',
      citations: [],
    };
  }

  return {
    reply:
      'I can check the status of your own submitted reports, explain issue categories, or guide you through confirming a nearby civic issue.',
    citations: [],
  };
}

async function answerAuthority(message) {
  const q = message.toLowerCase();

  if (q.includes('first') || q.includes('priority') || q.includes('critical') || q.includes('attention')) {
    const top = await Incident.find({ status: { $nin: ['resolved', 'rejected'] } })
      .sort({ priorityScore: -1, createdAt: 1 })
      .limit(3)
      .select('incidentId category location priorityScore severity status');

    if (top.length === 0) {
      return {
        reply: 'Database fact: There are currently no open incidents in the queue.',
        citations: [],
      };
    }

    const lines = top
      .map(
        (i) =>
          `${i.incidentId} (${i.category} at ${i.location}, score ${i.priorityScore}, status ${i.status})`
      )
      .join('; ');

    return {
      reply: `Database fact — highest-priority open incidents: ${lines}. Suggestion: Review these first in Priority Queue.`,
      citations: top.map((i) => i.incidentId),
    };
  }

  if (q.includes('longest') || q.includes('oldest') || q.includes('pending')) {
    const oldest = await Incident.find({ status: { $nin: ['resolved', 'rejected'] } })
      .sort({ createdAt: 1 })
      .limit(3)
      .select('incidentId category location status createdAt');

    if (oldest.length === 0) {
      return { reply: 'Database fact: No long-pending open incidents found.', citations: [] };
    }

    const lines = oldest
      .map((i) => `${i.incidentId} (${i.category}, ${i.status}, opened ${i.createdAt.toDateString()})`)
      .join('; ');

    return {
      reply: `Database fact — oldest unresolved incidents: ${lines}.`,
      citations: oldest.map((i) => i.incidentId),
    };
  }

  if (q.includes('category') || q.includes('increasing') || q.includes('summary')) {
    const counts = await Incident.aggregate([
      { $match: { status: { $nin: ['resolved', 'rejected'] } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 4 },
    ]);

    const summary = counts.map((c) => `${c._id}: ${c.count}`).join(', ');
    return {
      reply: summary
        ? `Database fact — open incidents by category: ${summary}.`
        : 'Database fact: No open incidents recorded.',
      citations: [],
    };
  }

  return {
    reply:
      'Ask me which incidents require attention first, which have been unresolved the longest, or for a category summary of open incidents.',
    citations: [],
  };
}

export async function generateAssistantReply({ message, user }) {
  if (!message || !message.trim()) {
    return { reply: 'Please enter a question.', citations: [] };
  }

  if (user.role === 'authority') {
    return answerAuthority(message);
  }
  return answerCitizen(message, user);
}