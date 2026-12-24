import { Incident } from '../models/Incident.js';

export async function findNearbyCandidates({ latitude, longitude, category, radiusMeters = 250 }) {
  const candidates = await Incident.find({
    status: { $nin: ['resolved', 'rejected'] },
    geoLocation: {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [longitude, latitude] },
        $maxDistance: radiusMeters,
      },
    },
  })
    .limit(10)
    .select('incidentId category location latitude longitude status priorityScore');

  return candidates.map((inc) => ({
    incidentId: inc.incidentId,
    id: inc._id,
    category: inc.category,
    categoryMatch: inc.category === category,
    location: inc.location,
    status: inc.status,
    priorityScore: inc.priorityScore,
    requiresHumanReview: true,
  }));
}