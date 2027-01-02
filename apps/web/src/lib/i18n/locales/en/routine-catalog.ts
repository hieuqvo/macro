/**
 * The scheduler's catalog of Macro routines. The server sends this text in
 * English; `catalog-text.ts` finds a message here by its English, so each must
 * read exactly as in `crates/ai/routines/routine_program/src/catalog.rs`.
 * `{name}` and `{?name}` mark a knob's place: keep them.
 */
export default {
  labelWithAi: 'Label with AI',
  setPriorityWithAi: 'Set priority with AI',
  askAi: 'Ask AI',
  postInChannel: 'Post in a channel',
  tagWithAi: 'Tag with AI',
  makeTask: 'Make a task',
  draftWithAi: 'Draft with AI',
  archiveWithAi: 'Archive with AI',
  makeTaskWithAi: 'Make a task with AI',
  writeWithAi: 'Write with AI',
  replyWithAi: 'Reply with AI',
  inboxTitle: 'Sort my inbox',
  inboxDescription: 'AI labels new email by topic',
  inboxStep: 'Label by topic',
  inboxSummary: 'Asks AI which of your labels fits each new email and adds it.',
  inboxSentence:
    'Label each new email with the one of your labels that fits it best.',
  triageTitle: 'Triage new tasks',
  triageDescription: 'AI sets each new task’s priority',
  triageStep: 'Set the priority',
  triageSummary: 'Asks AI which priority fits each new task and sets it.',
  triageSentence:
    "Set each new task's priority to the one that fits what it says.",
  briefTitle: 'Morning brief',
  briefDescription: 'Weekdays at 9, sum up my day',
  updatesTitle: 'Share updates',
  updatesDescription: 'Post finished tasks to a channel',
  updatesStep: 'Post the update',
  updatesSummary: "Posts the completed task's name in the channel picked.",
  updatesSentence: "Post “Done:” and the task's name in {channel}.",
  updatesChannel: 'Channel to post in',
  stuckTitle: 'Chase stuck tasks',
  stuckDescription: 'Fridays, list what’s stalled',
  emailTagsTitle: 'Tag new email',
  emailTagsDescription: 'AI tags new email Reply, Followup, Action or FYI',
  emailTagsStep: 'Tag by what it needs',
  emailTagsSummary:
    'Asks AI whether each new email needs a reply, a follow-up, other work, or nothing, and adds that personal tag.',
  emailTagsSentence:
    'Tag each new email {replyTag}, {followupTag}, {actionTag} or {fyiTag}, whichever fits.',
  emailTagsReply: 'Tag for email waiting on a reply',
  emailTagsFollowup: 'Tag for email to follow up on',
  emailTagsAction: 'Tag for email asking for work',
  emailTagsFyi: 'Tag for email with nothing to do',
  documentTagsTitle: 'Tag new documents',
  documentTagsDescription: 'AI tags new documents by topic',
  documentTagsStep: 'Tag by topic',
  documentTagsSummary:
    'Asks AI which of your personal tags fits each new document and adds it.',
  documentTagsSentence:
    'Tag each new document with the one of your personal tags that fits it best.',
  callTasksTitle: 'Tasks from my calls',
  callTasksDescription: 'After a call, make tasks for what I agreed to do',
  pipelineTitle: 'Weekly pipeline review',
  pipelineDescription: 'Mondays, list deals that need a next step',
  mentionsTitle: 'Catch up on mentions',
  mentionsDescription: 'Weekdays at 5, sum up where I was mentioned',
  pullRequestsTitle: 'Sum up new pull requests',
  pullRequestsDescription:
    'AI sums up each pull request opened in a repository',
  agentDigestTitle: 'Weekly agent digest',
  agentDigestDescription: 'Fridays, sum up what my agents did',
  taskRoutingTitle: 'Route new tasks',
  taskRoutingDescription:
    'AI adds context to each new task and suggests an owner',
  projectHygieneTitle: 'Project check-up',
  projectHygieneDescription:
    'Mondays, flag projects missing owners, dates or updates',
  weeklyWrapTitle: 'Weekly wrap',
  weeklyWrapDescription: 'Fridays, sum up what got done this week',
  projectUpdateTitle: 'Draft project updates',
  projectUpdateDescription:
    'Fridays, draft a status update for each project I lead',
  dateChangesTitle: 'Explain date changes',
  dateChangesDescription: 'When a due date moves, say what it affects',
  prdTasksTitle: 'Tasks from a spec',
  prdTasksDescription: 'Turn a new spec into tasks',
  recurringTaskTitle: 'Repeat a task',
  recurringTaskDescription: 'Mondays, make the same task again',
  recurringTaskStep: 'Make the task',
  recurringTaskSummary:
    'Makes the task again, assigned to you, due a set number of days later.',
  recurringTaskSentence:
    'Make a task named {name}, due {dueInDays} days later.',
  recurringTaskName: 'Task name',
  daysUntilDue: "Days until it's due",
  teamProgressTitle: 'Team progress',
  teamProgressDescription: 'Weekdays at 4, what shipped and what’s blocked',
  blockersTitle: 'Morning blocker check',
  blockersDescription: 'Weekdays at 9, list what’s blocking the team',
  replyDraftsTitle: 'Draft my replies',
  replyDraftsDescription: 'AI drafts a reply to email that’s waiting on me',
  replyDraftsStep: 'Draft the reply',
  replyDraftsSummary:
    'Asks AI whether a new email is waiting on your reply, and writes a draft reply from the thread.',
  replyDraftsSentence: 'When {?needsReply}, draft a reply. {style}',
  replyDraftsNeedsReply: 'the sender is waiting on a reply from me',
  replyDraftsStyle: 'How replies should read',
  archiveNoiseTitle: 'Archive the noise',
  archiveNoiseDescription:
    'AI archives newsletters and notifications I don’t act on',
  archiveNoiseSummary:
    'Asks AI whether each new email is noise, and archives its thread when it is sure enough. It leaves threads you have written in.',
  archiveNoiseSentence:
    'Archive the thread of each new email when {?isNoise}, if AI is at least {certainty}% sure.',
  archiveNoiseIsNoise: "it's a newsletter, promotion or notification",
  archiveNoiseCertainty: 'How sure AI must be (percent)',
  coldOutreachTitle: 'Decline cold outreach',
  coldOutreachDescription:
    'AI drafts a polite no to unsolicited sales and recruiting email',
  coldOutreachStep: 'Draft a decline',
  coldOutreachSummary:
    'Asks AI whether a new email is cold outreach, and drafts your decline as a reply. It skips threads you have answered and threads that hold a draft.',
  coldOutreachSentence:
    'When {?isColdOutreach}, draft a reply that says: {reply}',
  coldOutreachIsColdOutreach: "it's unsolicited sales or recruiting outreach",
  coldOutreachReply: 'What the decline says',
  emailTasksTitle: 'Tasks from my email',
  emailTasksDescription:
    'AI makes a task for email that asks me to do something',
  emailTasksSummary:
    'Asks AI whether each new email asks you for work, and makes a private task that links to it, one per conversation.',
  emailTasksSentence: 'Make a task for each new email when {?asksForWork}.',
  emailTasksAsksForWork: 'it asks me to do something other than reply',
  needsReplyTitle: 'What needs a reply',
  needsReplyDescription: 'Weekdays at 8:30, list who’s waiting on me',
  endOfDayTitle: 'End-of-day sweep',
  endOfDayDescription: 'Weekdays at 4:30, what can’t wait until tomorrow',
  delegatedTitle: 'Chase what I delegated',
  delegatedDescription: 'Mondays, list what I handed off that went quiet',
  promisesTitle: 'Promises I made',
  promisesDescription: 'Thursdays, list what I said I’d do and haven’t',
  newslettersTitle: 'Newsletter digest',
  newslettersDescription: 'Fridays, sum up this week’s newsletters',
  reconnectTitle: 'Reconnect with contacts',
  reconnectDescription: 'Monthly, list people I’ve lost touch with',
  meetingBriefTitle: "Brief me on today's meetings",
  meetingBriefDescription:
    'Weekdays at 8, who I’m meeting and what we said last time',
  oneOnOnePrepTitle: 'Prep for my 1:1s',
  oneOnOnePrepDescription: 'Weekdays at 8, a prep note for each 1:1 today',
  meetingAgendaTitle: 'Agenda for the team meeting',
  meetingAgendaDescription:
    'Thursdays, draft the agenda from the last two weeks',
  weekAheadTitle: 'Plan my week',
  weekAheadDescription: 'Sundays at 6, draft the week ahead',
  focusTimeTitle: 'Protect focus time',
  focusTimeDescription: 'Mondays, find focus blocks and meetings to skip',
  callFollowupsTitle: 'Follow-ups after my calls',
  callFollowupsDescription: 'After a call, draft the follow-up email I owe',
  callFollowupsStep: 'Draft the follow-up',
  callFollowupsSummary:
    'Reads the call’s transcript and, when you owe a follow-up, drafts one email addressed to the others who joined with a Macro account.',
  callFollowupsSentence:
    'After a call, when {?needsFollowup}, draft one follow-up email to the others on it. {style}',
  callFollowupsNeedsFollowup: "I said I'd follow up or send something",
  callFollowupsStyle: 'How the email should read',
  callRecapTitle: 'Recap my calls',
  callRecapDescription: 'After a call, who owns what',
  callRecapStep: 'Write the recap',
  callRecapSummary:
    "Reads the call's transcript and writes a document with what was decided, what is open and who does what.",
  callRecapSentence:
    'After each call, write a recap document: what was decided, what is still open, and who does what.',
  decisionLogTitle: 'Keep a decision log',
  decisionLogDescription: 'After a call, add its decisions to the log',
  decisionLogStep: 'Log the decisions',
  decisionLogSummary:
    "Reads the call's transcript and adds its decisions to the top of your decision log, making the log if there is none.",
  decisionLogSentence:
    'After each call, add its decisions to the top of {log}.',
  decisionLogDocument: 'Document to log decisions in',
  channelAnswersTitle: 'Answer questions in a channel',
  channelAnswersDescription:
    'AI answers questions in a channel from your documents',
  approvalsTitle: 'Collect what needs my approval',
  approvalsDescription: 'When I’m asked to approve something, make a task',
  approvalsSummary:
    'Asks AI whether a message that mentions you asks for an approval or a decision, and makes a private task that links to it.',
  approvalsSentence:
    'Make a task for each message that mentions me when {?asksApproval}.',
  approvalsAsksApproval: 'it asks me to approve or decide something',
  channelDigestTitle: 'Channel digest',
  channelDigestDescription: 'Weekdays at 5:30, what happened in my channels',
  customerFollowupsTitle: "Tell customers it's done",
  customerFollowupsDescription:
    'When a task is done, draft a note to who asked',
  questionnaireTitle: 'Answer questionnaires',
  questionnaireDescription:
    'Draft answers to a new questionnaire from your documents',
  invoicesTitle: 'Task for invoices due soon',
  invoicesDescription: 'AI makes a task to pay each invoice due soon',
  invoicesSummary:
    'Asks AI whether each new email is a bill due soon, and makes a task to pay it.',
  invoicesSentence:
    "When {?isInvoice} and it's due within {dueWithinDays} days, make a task to pay it with {priority} priority.",
  invoicesIsInvoice: "it's an invoice or bill to pay",
  invoicesPriority: 'Task priority',
  replyStyle:
    'Keep it as short as a reply I would write myself, friendly and direct.',
};
