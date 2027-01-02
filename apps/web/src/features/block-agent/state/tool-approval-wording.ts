/**
 * What a held tool call wants to do, in words a person reads at a glance:
 * "read your email", not `ListInboxes {"limit": 5}`. `whose` is the
 * possessive of the owner whose access the call spends ("your", "Alice's").
 */

import { t } from '@app/lib/i18n';
import type { ToolName as MacroToolName } from '@service-cognition/generated/tools/tool';

type Wording = (whose: string) => string;

/**
 * Every Macro tool, so a new one does not type-check until it is worded.
 * `null` for the tools that use nobody's access and so are never held.
 */
const MACRO_TOOLS: Record<MacroToolName, Wording | null> = {
  SetCompanyLogo: (whose) => t('toolApproval.setCompanyLogo', { whose }),
  AddCompanyDomain: (whose) => t('toolApproval.addCompanyDomain', { whose }),
  AddSharedCalendarEvent: (whose) =>
    t('toolApproval.addSharedCalendarEvent', { whose }),
  AddToPipeline: (whose) => t('toolApproval.addToPipeline', { whose }),
  BashCodeExecution: (whose) => t('toolApproval.bashCodeExecution', { whose }),
  BulkSetEntityPropertyOptions: (whose) =>
    t('toolApproval.bulkSetEntityPropertyOptions', { whose }),
  CalculateSpreadsheet: (whose) =>
    t('toolApproval.calculateSpreadsheet', { whose }),
  // The agent's own permissions: no one's data, never held.
  ChangePermissions: null,
  ChangeBooking: (whose) => t('toolApproval.changeBooking', { whose }),
  Comment: (whose) => t('toolApproval.comment', { whose }),
  CommentOnText: (whose) => t('toolApproval.commentOnText', { whose }),
  ConfigureAgent: (whose) => t('toolApproval.configureAgent', { whose }),
  ConfigureBot: (whose) => t('toolApproval.configureBot', { whose }),
  ConnectMcpServer: (whose) => t('toolApproval.connectMcpServer', { whose }),
  ContentSearch: (whose) => t('toolApproval.contentSearch', { whose }),
  CreateBookingLink: (whose) => t('toolApproval.createBookingLink', { whose }),
  CreateBot: (whose) => t('toolApproval.createBot', { whose }),
  CreateCalendarEvent: (whose) =>
    t('toolApproval.createCalendarEvent', { whose }),
  CreateChannel: (whose) => t('toolApproval.createChannel', { whose }),
  CreateCompany: (whose) => t('toolApproval.createCompany', { whose }),
  CreateConfirmedCalendarEvent: (whose) =>
    t('toolApproval.createCalendarEvent', { whose }),
  CreateContact: (whose) => t('toolApproval.createContact', { whose }),
  CreateDocument: (whose) => t('toolApproval.createDocument', { whose }),
  CreateForm: (whose) => t('toolApproval.createForm', { whose }),
  CreateImportEntity: (whose) =>
    t('toolApproval.createImportEntity', { whose }),
  CreateInitiative: (whose) => t('toolApproval.createInitiative', { whose }),
  CreatePipeline: (whose) => t('toolApproval.createPipeline', { whose }),
  CreateProject: (whose) => t('toolApproval.createProject', { whose }),
  CreateRoutine: (whose) => t('toolApproval.createRoutine', { whose }),
  CreateSkill: (whose) => t('toolApproval.createSkill', { whose }),
  CreateTag: (whose) => t('toolApproval.createTag', { whose }),
  DeleteBot: (whose) => t('toolApproval.deleteBot', { whose }),
  DeleteCalendarEvent: (whose) =>
    t('toolApproval.deleteCalendarEvent', { whose }),
  DeleteCallRecord: (whose) => t('toolApproval.deleteCallRecord', { whose }),
  DeleteChannelMessage: (whose) =>
    t('toolApproval.deleteChannelMessage', { whose }),
  DeleteDatabaseView: (whose) =>
    t('toolApproval.deleteDatabaseView', { whose }),
  DeleteComment: (whose) => t('toolApproval.deleteComment', { whose }),
  DeleteImportEntity: (whose) =>
    t('toolApproval.deleteImportEntity', { whose }),
  DeleteInitiative: (whose) => t('toolApproval.deleteInitiative', { whose }),
  DeleteRoutine: (whose) => t('toolApproval.deleteRoutine', { whose }),
  DeleteTag: (whose) => t('toolApproval.deleteTag', { whose }),
  DescribeDatabase: (whose) => t('toolApproval.describeDatabase', { whose }),
  DiscoverConnectors: null,
  DescribeCodeTools: null,
  DispatchCodingAgent: (whose) =>
    t('toolApproval.dispatchCodingAgent', { whose }),
  DuplicateItem: (whose) => t('toolApproval.duplicateItem', { whose }),
  EditBookingLink: (whose) => t('toolApproval.editBookingLink', { whose }),
  ApplyCanvasEdits: (whose) => t('toolApproval.applyCanvasEdits', { whose }),
  EditCanvas: (whose) => t('toolApproval.applyCanvasEdits', { whose }),
  EditChannelMessage: (whose) =>
    t('toolApproval.editChannelMessage', { whose }),
  EditDocument: (whose) => t('toolApproval.editDocument', { whose }),
  EditComment: (whose) => t('toolApproval.editComment', { whose }),
  EditForm: (whose) => t('toolApproval.editForm', { whose }),
  EditPipeline: (whose) => t('toolApproval.editPipeline', { whose }),
  EditPresentation: (whose) => t('toolApproval.editPresentation', { whose }),
  EditSpreadsheet: (whose) => t('toolApproval.editSpreadsheet', { whose }),
  EditTag: (whose) => t('toolApproval.editTag', { whose }),
  EditWordDocument: (whose) => t('toolApproval.editDocument', { whose }),
  ExportPipelineCsv: (whose) => t('toolApproval.exportPipelineCsv', { whose }),
  FindPipelineEntries: (whose) =>
    t('toolApproval.findPipelineEntries', { whose }),
  ExecuteCode: (whose) => t('toolApproval.executeCode', { whose }),
  GenerateObject: (whose) => t('toolApproval.generateObject', { whose }),
  Decide: (whose) => t('toolApproval.decide', { whose }),
  GenerateImage: (whose) => t('toolApproval.generateImage', { whose }),
  GetBookingInsights: (whose) =>
    t('toolApproval.getBookingInsights', { whose }),
  GetBookingRescheduleSlots: (whose) =>
    t('toolApproval.getBookingRescheduleSlots', { whose }),
  GetBotWebhooks: (whose) => t('toolApproval.getBotWebhooks', { whose }),
  GetCompany: (whose) => t('toolApproval.getCompany', { whose }),
  GetEntityProperties: (whose) =>
    t('toolApproval.getEntityProperties', { whose }),
  GetTeamAvailability: (whose) =>
    t('toolApproval.getTeamAvailability', { whose }),
  GetUserActivity: (whose) => t('toolApproval.getUserActivity', { whose }),
  GetThread: (whose) => t('toolApproval.getThread', { whose }),
  ImportCompaniesCsv: (whose) =>
    t('toolApproval.importCompaniesCsv', { whose }),
  ImportFromLinear: (whose) => t('toolApproval.importFromLinear', { whose }),
  ImportFromJira: (whose) => t('toolApproval.importFromJira', { whose }),
  ImportFromAsana: (whose) => t('toolApproval.importFromAsana', { whose }),
  ImportFromClickup: (whose) => t('toolApproval.importFromClickup', { whose }),
  ImportFromHubspot: (whose) => t('toolApproval.importFromHubspot', { whose }),
  ImportFromGoogleDrive: (whose) =>
    t('toolApproval.importFromGoogleDrive', { whose }),
  ImportFromAttio: (whose) => t('toolApproval.importFromAttio', { whose }),
  ImportFromNotion: (whose) => t('toolApproval.importFromNotion', { whose }),
  ImportNotionPage: (whose) => t('toolApproval.importNotionPage', { whose }),
  ImportPipelineCsv: (whose) => t('toolApproval.importPipelineCsv', { whose }),
  IssueBotCredential: (whose) =>
    t('toolApproval.issueBotCredential', { whose }),
  ListAgents: (whose) => t('toolApproval.listAgents', { whose }),
  ListBookings: (whose) => t('toolApproval.listBookings', { whose }),
  ListBookingLinks: (whose) => t('toolApproval.listBookingLinks', { whose }),
  ListBots: (whose) => t('toolApproval.listBots', { whose }),
  ListCalendarEvents: (whose) =>
    t('toolApproval.listCalendarEvents', { whose }),
  ListCalendars: (whose) => t('toolApproval.listCalendarEvents', { whose }),
  ListCodingAgents: (whose) => t('toolApproval.listCodingAgents', { whose }),
  ListAgentUpdates: (whose) => t('toolApproval.listAgentUpdates', { whose }),
  ListCompanies: (whose) => t('toolApproval.getCompany', { whose }),
  ListDatabases: (whose) => t('toolApproval.listDatabases', { whose }),
  ListEntities: (whose) => t('toolApproval.listEntities', { whose }),
  ListForms: (whose) => t('toolApproval.listForms', { whose }),
  ListImportEntities: (whose) =>
    t('toolApproval.listImportEntities', { whose }),
  ListInboxes: (whose) => t('toolApproval.listInboxes', { whose }),
  ListInitiatives: (whose) => t('toolApproval.listInitiatives', { whose }),
  ListLabels: (whose) => t('toolApproval.listLabels', { whose }),
  ListNotifications: (whose) => t('toolApproval.listNotifications', { whose }),
  ListPipelines: (whose) => t('toolApproval.listPipelines', { whose }),
  ListRoutines: (whose) => t('toolApproval.listRoutines', { whose }),
  ListSkills: (whose) => t('toolApproval.listSkills', { whose }),
  ListTags: (whose) => t('toolApproval.listTags', { whose }),
  ListTeamMembers: (whose) => t('toolApproval.listTeamMembers', { whose }),
  LoadTools: null,
  LogTime: (whose) => t('toolApproval.logTime', { whose }),
  ManageBotChannelAccess: (whose) =>
    t('toolApproval.manageBotChannelAccess', { whose }),
  ManageChannelParticipants: (whose) =>
    t('toolApproval.manageChannelParticipants', { whose }),
  MarkNotificationsDone: (whose) =>
    t('toolApproval.markNotificationsDone', { whose }),
  MarkNotificationsSeen: (whose) =>
    t('toolApproval.markNotificationsSeen', { whose }),
  MergeRecords: (whose) => t('toolApproval.mergeRecords', { whose }),
  MoveToProject: (whose) => t('toolApproval.moveToProject', { whose }),
  MoveToTrash: (whose) => t('toolApproval.moveToTrash', { whose }),
  MuteNotifications: (whose) => t('toolApproval.muteNotifications', { whose }),
  NameSearch: (whose) => t('toolApproval.contentSearch', { whose }),
  OpenDirectMessage: (whose) => t('toolApproval.openDirectMessage', { whose }),
  PreviewMerge: (whose) => t('toolApproval.previewMerge', { whose }),
  QueryDatabase: (whose) => t('toolApproval.queryDatabase', { whose }),
  ReactToChannelMessage: (whose) =>
    t('toolApproval.reactToChannelMessage', { whose }),
  ReadActivity: (whose) => t('toolApproval.readActivity', { whose }),
  ReadBookingSettings: (whose) =>
    t('toolApproval.readBookingSettings', { whose }),
  ReadCalendarEvent: (whose) => t('toolApproval.listCalendarEvents', { whose }),
  ReadCallRecord: (whose) => t('toolApproval.readCallRecord', { whose }),
  ReadChannelMessageContext: (whose) =>
    t('toolApproval.readChannelMessageContext', { whose }),
  ReadChannelMessages: (whose) =>
    t('toolApproval.readChannelMessageContext', { whose }),
  ReadChannelThread: (whose) =>
    t('toolApproval.readChannelMessageContext', { whose }),
  CreateAgentSession: (whose) =>
    t('toolApproval.createAgentSession', { whose }),
  ManageAgentSession: (whose) =>
    t('toolApproval.manageAgentSession', { whose }),
  ReadAgentSessionSharing: (whose) =>
    t('toolApproval.readAgentSessionSharing', { whose }),
  ReadTimeEntries: (whose) => t('toolApproval.readTimeEntries', { whose }),
  UpdateAgentSessionSharing: (whose) =>
    t('toolApproval.updateAgentSessionSharing', { whose }),
  ReadAgentSession: (whose) => t('toolApproval.readAgentSession', { whose }),
  ReadChat: (whose) => t('toolApproval.readChat', { whose }),
  ReadCodeDocs: null,
  ReadCanvas: (whose) => t('toolApproval.readCanvas', { whose }),
  RenderCanvas: (whose) => t('toolApproval.renderCanvas', { whose }),
  ReadContent: (whose) => t('toolApproval.readContent', { whose }),
  ReadDiscussion: (whose) => t('toolApproval.readDiscussion', { whose }),
  ReadDesign: (whose) => t('toolApproval.readDesign', { whose }),
  ReadForm: (whose) => t('toolApproval.readForm', { whose }),
  ReadIllustratorDocument: (whose) =>
    t('toolApproval.readIllustratorDocument', { whose }),
  ReadInitiative: (whose) => t('toolApproval.readInitiative', { whose }),
  ReadInitiativeActivity: (whose) =>
    t('toolApproval.readInitiativeActivity', { whose }),
  ReadMemory: (whose) => t('toolApproval.readMemory', { whose }),
  ReadMetadata: (whose) => t('toolApproval.readMetadata', { whose }),
  ReadPhotoshopDocument: (whose) =>
    t('toolApproval.readPhotoshopDocument', { whose }),
  ReadPresentation: (whose) => t('toolApproval.readPresentation', { whose }),
  RenderPresentation: (whose) =>
    t('toolApproval.renderPresentation', { whose }),
  ReadProject: (whose) => t('toolApproval.readProject', { whose }),
  ReadRoutine: (whose) => t('toolApproval.readRoutine', { whose }),
  ReadSkill: (whose) => t('toolApproval.readSkill', { whose }),
  ReadSpreadsheet: (whose) => t('toolApproval.readSpreadsheet', { whose }),
  ReadThread: (whose) => t('toolApproval.getThread', { whose }),
  ReadWordDocument: (whose) => t('toolApproval.readContent', { whose }),
  RemoveCompanyDomain: (whose) =>
    t('toolApproval.removeCompanyDomain', { whose }),
  RemoveFromPipeline: (whose) =>
    t('toolApproval.removeFromPipeline', { whose }),
  RenameChannel: (whose) => t('toolApproval.renameChannel', { whose }),
  RenameDocument: (whose) => t('toolApproval.renameDocument', { whose }),
  RenameItem: (whose) => t('toolApproval.renameItem', { whose }),
  ResolveComment: (whose) => t('toolApproval.resolveComment', { whose }),
  RunRoutine: (whose) => t('toolApproval.runRoutine', { whose }),
  SaveDatabaseQuery: (whose) => t('toolApproval.saveDatabaseQuery', { whose }),
  SaveDatabaseView: (whose) => t('toolApproval.saveDatabaseView', { whose }),
  SearchSkills: (whose) => t('toolApproval.searchSkills', { whose }),
  SearchTools: null,
  ShowPermissions: null,
  SelfKnowledge: null,
  SendChannelMessage: (whose) =>
    t('toolApproval.sendChannelMessage', { whose }),
  SendConfirmedEmail: (whose) =>
    t('toolApproval.sendConfirmedEmail', { whose }),
  SendEmail: (whose) => t('toolApproval.sendConfirmedEmail', { whose }),
  SetEntityProperty: (whose) => t('toolApproval.setEntityProperty', { whose }),
  SetFavorite: (whose) => t('toolApproval.setFavorite', { whose }),
  SetFormAccess: (whose) => t('toolApproval.setFormAccess', { whose }),
  SetSenderPolicy: (whose) => t('toolApproval.setSenderPolicy', { whose }),
  ShareWithChannel: (whose) => t('toolApproval.shareWithChannel', { whose }),
  Subagent: (whose) => t('toolApproval.subagent', { whose }),
  Delegate: (whose) => t('toolApproval.delegate', { whose }),
  StopRun: (whose) => t('toolApproval.stopRun', { whose }),
  MessageRun: (whose) => t('toolApproval.messageRun', { whose }),
  SearchRuns: (whose) => t('toolApproval.searchRuns', { whose }),
  ReadRun: (whose) => t('toolApproval.readRun', { whose }),
  TextEditorCodeExecution: (whose) =>
    t('toolApproval.textEditorCodeExecution', { whose }),
  UpdateBookingSettings: (whose) =>
    t('toolApproval.updateBookingSettings', { whose }),
  UpdateCalendarEvent: (whose) =>
    t('toolApproval.updateCalendarEvent', { whose }),
  UpdateCallRecord: (whose) => t('toolApproval.updateCallRecord', { whose }),
  UpdateInitiative: (whose) => t('toolApproval.updateInitiative', { whose }),
  UpdateInitiativeSharing: (whose) =>
    t('toolApproval.updateInitiativeSharing', { whose }),
  UpdatePipelineEntries: (whose) =>
    t('toolApproval.updatePipelineEntries', { whose }),
  UpdateMemory: (whose) => t('toolApproval.updateMemory', { whose }),
  UpdateRoutine: (whose) => t('toolApproval.updateRoutine', { whose }),
  UpdateSharing: (whose) => t('toolApproval.updateSharing', { whose }),
  UpdateThreadLabels: (whose) =>
    t('toolApproval.updateThreadLabels', { whose }),
  UploadFile: (whose) => t('toolApproval.uploadFile', { whose }),
  WebFetch: null,
  WebSearch: null,
};

function isMacroTool(tool: string): tool is MacroToolName {
  return Object.hasOwn(MACRO_TOOLS, tool);
}

/** `ListEntities` → `list entities`, `linear-create-issue` → `linear create issue`. */
function toolWords(tool: string): string {
  return tool
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .trim()
    .toLowerCase();
}

/** The verb phrase for a held call, e.g. `read your email`. */
export function describeToolCall(
  server: { slug: string; name: string },
  tool: string,
  whose: string
): string {
  if (server.slug !== 'macro') {
    return t('toolApproval.useAppTool', {
      whose,
      app: server.name,
      tool: toolWords(tool),
    });
  }
  // A tool newer than this build, or one never held, reads by its name.
  const wording = isMacroTool(tool) ? MACRO_TOOLS[tool] : null;
  return wording
    ? wording(whose)
    : t('toolApproval.useWorkspaceTool', { whose, tool: toolWords(tool) });
}

/**
 * What approving a call for good covers, as a verb phrase: the same tool on
 * Macro, whose one server reaches all of the owner's data, or the whole
 * connected app.
 */
export function describeStandingApproval(
  server: { slug: string; name: string },
  tool: string,
  whose: string
): string {
  return server.slug === 'macro'
    ? describeToolCall(server, tool, whose)
    : t('toolApproval.useApp', { whose, app: server.name });
}

/** `Alice Seed` → `Alice Seed's`; a name ending in s takes a bare apostrophe. */
export function possessive(name: string): string {
  return name.endsWith('s')
    ? t('toolApproval.ownedByPlural', { name })
    : t('toolApproval.ownedBy', { name });
}
