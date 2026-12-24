import api from './api.js';
import { APP_CONFIG } from '../constants/config.js';
import { ROLES } from '../constants/roles.js';

const delay = (ms = 550) => new Promise((resolve) => setTimeout(resolve, ms));

function demoReply(message, role) {
  const q = message.toLowerCase();

  if (role === ROLES.AUTHORITY) {
    if (q.includes('critical') || q.includes('pending')) {
      return 'There are critical incidents open. Review Priority Queue to triage the highest-scoring reports first.';
    }
    if (q.includes('priority') || q.includes('score')) {
      return 'Priority scores combine visual severity, location importance, related reports, and citizen confirmations.';
    }
    return 'Ask me to summarize pending incidents, explain priority scores, or review department turnaround times.';
  }

  if (q.includes('pothole') || q.includes('report')) {
    return 'Open "Report an Issue", upload a photo, confirm the location, choose a category, preview the analysis, and submit.';
  }
  if (q.includes('status') || q.includes('under review')) {
    return '"Under Review" means your report was received and is being checked for verification and nearby duplicates.';
  }
  return 'I can help you pick a category, track a report status, or confirm a nearby civic issue.';
}

export const assistantService = {
  async sendMessage({ message, role = ROLES.CITIZEN, history = [] }) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return {
        reply: demoReply(message, role),
        demo: true,
      };
    }

    const { data } = await api.post('/assistant/chat', {
      message,
      role,
      history,
    });
    return data.data || data;
  },
};

export default assistantService;