import { Department } from '../models/Department.js';
import { Incident } from '../models/Incident.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const DEFAULT_DEPARTMENTS = [
  {
    departmentName: 'Roads & Infrastructure',
    departmentCode: 'ROADS',
    description: 'Potholes, road surface repairs, footpaths, and street signage.',
  },
  {
    departmentName: 'Sanitation & Waste',
    departmentCode: 'SANITATION',
    description: 'Garbage collection, overflowing bins, and public cleanliness.',
  },
  {
    departmentName: 'Electrical & Lighting',
    departmentCode: 'ELECTRICAL',
    description: 'Streetlight outages, poles, and public electrical safety.',
  },
  {
    departmentName: 'Water & Drainage',
    departmentCode: 'WATER',
    description: 'Water pipe leakages, blocked drains, and storm water flow.',
  },
  {
    departmentName: 'General Civic Services',
    departmentCode: 'GENERAL',
    description: 'Multi-department civic issues and rapid response triage.',
  },
];

async function ensureDefaultDepartments() {
  const count = await Department.countDocuments();
  if (count === 0) {
    await Department.insertMany(DEFAULT_DEPARTMENTS);
  }
}

export const listDepartments = asyncHandler(async (_req, res) => {
  await ensureDefaultDepartments();

  const [departments, stats] = await Promise.all([
    Department.find({ isActive: true }).sort({ departmentName: 1 }).lean(),
    Incident.aggregate([
      { $match: { assignedDepartment: { $ne: null } } },
      {
        $group: {
          _id: '$assignedDepartment',
          totalCount: { $sum: 1 },
          openCount: {
            $sum: { $cond: [{ $in: ['$status', ['resolved', 'rejected']] }, 0, 1] },
          },
          resolvedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const statsMap = new Map(stats.map((s) => [s._id.toString(), s]));
  const enriched = departments.map((dept) => {
    const s = statsMap.get(dept._id.toString()) || {
      totalCount: 0,
      openCount: 0,
      resolvedCount: 0,
    };
    return {
      ...dept,
      openCount: s.openCount,
      resolvedCount: s.resolvedCount,
      totalCount: s.totalCount,
    };
  });

  res
    .status(200)
    .json(new ApiResponse(200, { departments: enriched }, 'Departments retrieved'));
});

export const createDepartment = asyncHandler(async (req, res) => {
  const { departmentName, departmentCode, description } = req.body;
  if (!departmentName?.trim() || !departmentCode?.trim()) {
    throw new ApiError(400, 'Department name and code are required.');
  }

  const department = await Department.create({
    departmentName: departmentName.trim(),
    departmentCode: departmentCode.trim().toUpperCase(),
    description: description?.trim() || '',
  });

  res
    .status(201)
    .json(new ApiResponse(201, { department }, 'Department created'));
});