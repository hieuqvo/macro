export default {
  untitledRoutine: 'Untitled routine',
  onceOn: 'Once on {{when}}',
  chooseSingle: 'Choose a date and time for a single run.',
  never: 'Never',
  invalidDate: 'Invalid date',
  appsNeedAi: 'Apps are for an Ask AI step. Add one, or remove the apps.',
  subRoutine:
    'Sub-routine “{{name}}” doesn’t type-check yet. Draft the routine again.',
  needInstructions: 'Instructions are required.',
  validModel: 'Choose a valid model or agent.',
  chooseDateTime: 'Choose a date and time.',
  chooseFuture: 'Choose a time in the future.',
  validTime: 'Choose a valid time.',
  selectDay: 'Select at least one day.',
  pickDay: 'Pick a day between 1 and 31.',
  validZone: 'Choose a valid time zone, such as America/New_York.',
  connectRequired: 'Connect {{names}}, which this routine requires.',
  tryAgain: 'Please try again.',
  addStep: 'Add a step to tell this routine what to do.',
  oneAgent: 'A routine can hand off to one Ask AI step. Remove the others.',
  tellAgent: 'Tell the agent what to do.',
  needTitle: 'Give each code step a short title.',
  codeEmpty: 'A code step’s code is empty or too long. Ask AI to rewrite it.',
  stepTypeCheck:
    '“{{title}}” doesn’t type-check yet. Draft the routine again or remove that step.',
  sameOutput:
    'Two steps name their output the same. Remove one and add it again.',
  draftFailed: 'Couldn’t draft that routine. Please try again.',
  tooLarge:
    'This routine is too large for AI to draft. Shorten it and try again.',
  tooLong:
    'Drafting took too long. Try again, or describe the routine more simply.',
  lostConnection:
    'Lost the connection while drafting. Check your connection and try again.',
  cannotRun: 'The draft used steps Macro can’t run. Try rephrasing.',
  mentionOwn: 'Mention one of your own items, or delete each missing one.',
  copyName: '{{name}} copy',
  tooMany:
    'Too many routines are drafting. Wait for one to finish, or cancel one.',
  signedIn: 'You signed in again while this draft was starting.',
  writeStepFailed: 'Couldn’t write that step. Please try again.',
  changeStepFailed: 'Couldn’t change that step. Please try again.',
  githubFailed: 'Failed to connect GitHub',
  githubConnected: 'GitHub connected',
  startFailed: 'Failed to start run',
  routineUpdateFailed: 'Failed to update routine',
  duplicateFailed: 'Failed to duplicate routine',
  keepFailed: 'Failed to keep the routine',
  codeFailed: 'Failed to update the routine’s code',
  descriptionLimit: {
    one: 'Keep the description under {{count}} characters.',
    other: 'Keep the description under {{count}} characters.',
  },
  stepLimit: {
    one: 'A routine can have at most {{count}} steps.',
    other: 'A routine can have at most {{count}} steps.',
  },
  instructionsLimit: {
    one: 'Keep the agent’s instructions under {{count}} characters.',
    other: 'Keep the agent’s instructions under {{count}} characters.',
  },
};
