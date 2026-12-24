import mongoose from 'mongoose';
import { Incident } from '../models/Incident.js';
import { Department } from '../models/Department.js';
import { Report } from '../models/Report.js';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';

const ALLOWED_TRANSITIONS = {
  submitted: ['under_review', 'assigned', 'in_progress', 'resolved', 'rejected'],
  under_review: ['assigned', 'in_progress', 'resolved', 'rejected'],
  assigned: ['in_progress', 'resolved', 'under_review', 'rejected'],
  in_progress: ['resolved', 'assigned', 'rejected'],
  resolved: ['in_progress', 'under_review'],
  rejected: ['under_review', 'submitted'],
};

async function findIncidentByKey(id) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return Incident.findById(id);
  }
  return Incident.findOne({ incidentId: id });
}

async function notifyLinkedCitizens(incident, { type, title, message }) {
  if (!incident.relatedReports?.length) return;
  try {
    const reports = await Report.find({ _id: { $in: incident.relatedReports } }).select(
      '_id citizenId'
    );
    const seen = new Set();
    const docs = [];
    for (const rpt of reports) {
      const uid = rpt.citizenId?.toString();
      if (!uid || seen.has(uid)) continue;
      seen.add(uid);
      docs.push({
        userId: rpt.citizenId,
        type,
        title,
        message,
        relatedReport: rpt._id,
        relatedIncident: incident._id,
      });
    }
    if (docs.length) await Notification.insertMany(docs);
  } catch {
    // Non-blocking notification delivery
  }
}

export async function listIncidents(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.category && query.category !== 'all') filter.category = query.category;
  if (query.severity && query.severity !== 'all') filter.severity = query.severity;
  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.departmentId && mongoose.Types.ObjectId.isValid(query.departmentId)) {
    filter.assignedDepartment = query.departmentId;
  }

  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ incidentId: regex }, { description: regex }, { location: regex }];
  }

  const sortBy =
    query.sortBy === 'createdAt' ? { createdAt: -1 } : { priorityScore: -1, createdAt: -1 };

  const [incidents, total] = await Promise.all([
    Incident.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(limit)
      .populate('assignedDepartment', 'departmentName departmentCode')
      .select('-confirmedBy'),
    Incident.countDocuments(filter),
  ]);

  return {
    incidents,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getIncidentById(id) {
  const query = mongoose.Types.ObjectId.isValid(id)
    ? Incident.findById(id)
    : Incident.findOne({ incidentId: id });

  const incident = await query
    .populate('assignedDepartment', 'departmentName departmentCode')
    .populate(
      'relatedReports',
      'reportId category status location submittedAt imageUrl videoUrl media aiAnalysis description'
    );

  if (!incident) {
    throw new ApiError(404, 'Incident not found.');
  }

  return incident;
}

export async function updateIncidentStatus(id, { status, note }, actor) {
  const incident = await findIncidentByKey(id);
  if (!incident) {
    throw new ApiError(404, 'Incident not found.');
  }

  const allowed = ALLOWED_TRANSITIONS[incident.status] || [];
  if (incident.status !== status && !allowed.includes(status)) {
    throw new ApiError(
      400,
      `Cannot transition incident from "${incident.status}" to "${status}".`
    );
  }

  const previousStatus = incident.status;
  incident.status = status;
  incident.auditLog.push({
    action: 'STATUS_CHANGED',
    actorId: actor._id,
    details: note || `${previousStatus.replace('_', ' ')} → ${status.replace('_', ' ')}`,
  });

  await incident.save();

  if (incident.relatedReports?.length) {
    await Report.updateMany(
      { _id: { $in: incident.relatedReports } },
      { $set: { status } }
    );
  }

  const prettyStatus = status.replace('_', ' ');
  await notifyLinkedCitizens(incident, {
    type: status === 'resolved' ? 'resolved' : 'status',
    title: `Incident ${incident.incidentId}: ${prettyStatus}`,
    message:
      note ||
      `Your reported ${incident.category.replace('_', ' ')} issue at ${incident.location} is now ${prettyStatus}.`,
  });

  return getIncidentById(incident._id);
}

export async function assignDepartment(id, { departmentId, note }, actor) {
  const [incident, department] = await Promise.all([
    findIncidentByKey(id),
    Department.findById(departmentId),
  ]);

  if (!incident) throw new ApiError(404, 'Incident not found.');
  if (!department || !department.isActive) {
    throw new ApiError(404, 'Active department not found.');
  }

  incident.assignedDepartment = department._id;
  let statusChanged = false;
  if (incident.status === 'submitted' || incident.status === 'under_review') {
    incident.status = 'assigned';
    statusChanged = true;
  }

  incident.auditLog.push({
    action: 'DEPARTMENT_ASSIGNED',
    actorId: actor._id,
    details: note || `Assigned to ${department.departmentName}`,
  });

  await incident.save();

  if (statusChanged && incident.relatedReports?.length) {
    await Report.updateMany(
      { _id: { $in: incident.relatedReports } },
      { $set: { status: 'assigned' } }
    );
  }

  await notifyLinkedCitizens(incident, {
    type: 'status',
    title: `Assigned to ${department.departmentName}`,
    message:
      note ||
      `Incident ${incident.incidentId} at ${incident.location} has been assigned to ${department.departmentName}.`,
  });

  return getIncidentById(incident._id);
}

export async function addAuthorityComment(id, text, actor) {
  const incident = await findIncidentByKey(id);
  if (!incident) throw new ApiError(404, 'Incident not found.');

  incident.comments.push({
    authorId: actor._id,
    authorName: actor.name,
    text,
  });

  incident.auditLog.push({
    action: 'COMMENT_ADDED',
    actorId: actor._id,
    details: text.slice(0, 120),
  });

  await incident.save();

  await notifyLinkedCitizens(incident, {
    type: 'comment',
    title: `Official update on ${incident.incidentId}`,
    message: `${actor.name}: ${text}`,
  });

  return getIncidentById(incident._id);
}

export async function confirmIncident(id, user) {
  const incident = await findIncidentByKey(id);
  if (!incident) throw new ApiError(404, 'Incident not found.');

  const alreadyConfirmed = incident.confirmedBy.some(
    (uid) => uid.toString() === user._id.toString()
  );
  if (alreadyConfirmed) {
    throw new ApiError(409, 'You have already confirmed this incident.');
  }

  incident.confirmedBy.push(user._id);
  incident.citizenConfirmationCount += 1;
  if (incident.priorityFactors) {
    incident.priorityFactors.citizenConfirmations = incident.citizenConfirmationCount;
  }
  await incident.save();

  return {
    incidentId: incident.incidentId,
    citizenConfirmationCount: incident.citizenConfirmationCount,
  };
}