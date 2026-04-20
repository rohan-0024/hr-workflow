/* ── Mock Automations API ── */

const AUTOMATIONS = [
  {
    id: 'send_email',
    label: 'Send Email',
    description: 'Send an automated email notification',
    params: ['to', 'subject', 'body'],
  },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    description: 'Generate a document from a template',
    params: ['template', 'recipient'],
  },
  {
    id: 'create_ticket',
    label: 'Create Ticket',
    description: 'Create a support/HR ticket',
    params: ['title', 'priority', 'assignee'],
  },
  {
    id: 'send_slack',
    label: 'Send Slack Message',
    description: 'Post a message to a Slack channel',
    params: ['channel', 'message'],
  },
  {
    id: 'update_hris',
    label: 'Update HRIS Record',
    description: 'Update employee record in HRIS system',
    params: ['employeeId', 'field', 'value'],
  },
  {
    id: 'schedule_meeting',
    label: 'Schedule Meeting',
    description: 'Schedule a calendar meeting',
    params: ['title', 'attendees', 'datetime'],
  },
  {
    id: 'run_background_check',
    label: 'Run Background Check',
    description: 'Initiate automated background verification',
    params: ['candidateId', 'checkType'],
  },
];

/**
 * GET /automations — returns the list of available automated actions
 */
export async function fetchAutomations() {
  // Simulate network delay
  await new Promise((r) => setTimeout(r, 300));
  return [...AUTOMATIONS];
}

/**
 * Get a single automation by ID
 */
export function getAutomationById(id) {
  return AUTOMATIONS.find((a) => a.id === id) || null;
}
