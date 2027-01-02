export default {
  title: { other: 'Share {{count}} items' },
  items: { one: '{{count}} item', other: '{{count}} items' },
  allItems: { other: 'all {{count}} items' },
  allItemsStart: { other: 'All {{count}} items' },
  someItems: '{{some}} of {{total}} items',
  people: { one: '{{count}} person', other: '{{count}} people' },
  moreNames: { other: '{{count}} more' },
  unknownPerson: 'Unknown person',
  conversation: 'Conversation',
  optionalMessage: 'Optional message',
  formLoadFailed: 'This form’s sharing couldn’t be loaded.',
  share: 'Share',
  sharedWith: 'Shared with {{name}}',
  sharedWithMany: { other: 'Shared with {{count}} recipients' },
  viewInChannel: 'View in channel',
  leftOut: {
    one: '{{items}} will be left out, because only its owner can share it.',
    other:
      '{{items}} will be left out, because only their owners can share them.',
  },
  notOwner: {
    one: "You don't own {{items}}, so recipients get view access through the message. Only its owner can grant more.",
    other:
      "You don't own {{items}}, so recipients get view access through the message. Only their owners can grant more.",
  },
  split: {
    other:
      'Each recipient gets {{count}} messages, because a message holds up to {{max}} items. Your message goes in the first.',
  },
  someMissing: 'Not every recipient got every item.',
  accessNotUpdated:
    'Every recipient got every item, but some access was not updated.',
  retryNote: '{{summary}} Retry repeats only what failed.',
  didNotGet: '{{name}} did not get {{items}}.',
  gotButFailed: '{{name}} got {{items}}, but access was not updated.',
  gotButNotAllowed:
    '{{name}} got {{items}}, but only the owner can change access.',
  gotButUnsupported:
    '{{name}} got {{items}}, but access cannot be changed here.',
  mixedAccess: 'Mixed access',
  linkMixed: 'Anyone or team members with the link',
  currentAccess: 'Current access',
  peopleWithAccess: 'People with access',
  noOneElse: 'No one else has been added to these items.',
  generalAccess: 'General access',
  linkSharing: 'Link sharing',
  turnOffLink: 'Turn off link sharing',
  confirmLinkOff: 'Confirm turning off link sharing',
  keepLink: 'Keep link sharing',
  linkOffQuestion:
    "Turn off link sharing on {{items}}? Turning off a document's link also removes everyone added to it directly when it runs.",
  linkOffSweeps:
    "Turn off link sharing on {{items}}? Turning off a document's link also removes everyone added to it directly: {{people}} on {{sweptItems}}, and anyone added before it runs.",
  turnOffTeam: 'Turn off team access',
  restrict: 'Restrict access',
  restrictHint:
    "Remove everyone above and turn off link and team sharing. Access through a folder you didn't select stays.",
  confirmRestrict: 'Confirm restricting access',
  keepAccess: 'Keep access',
  restrictItems: 'Restrict {{items}}',
  restrictQuestion:
    "Restrict access to {{items}}? Everyone listed above loses access, and link and team sharing turn off. Access through a folder you didn't select stays.",
  restrictSweeps:
    'On a document with link sharing, anyone added directly before it runs loses access too.',
  unnamedConversations: {
    one: "This includes a conversation whose name couldn't be loaded.",
    other:
      "This includes {{count}} conversations whose name couldn't be loaded.",
  },
  loadingName: 'Loading name',
  removeFrom: 'Remove {{name}} from {{items}}',
  recipient: 'recipient',
  remove: 'Remove',
  locked: {
    other:
      "You can't change sharing on {{count}} of {{total}} items ({{names}}). Only an item's owner can.",
  },
  loadFailed: {
    one: "Couldn't load who has {{names}}, so it is left out.",
    other: "Couldn't load who has {{names}}, so they are left out.",
  },
  folderCascade:
    'Taking access away from a folder also takes away the access it gave to everything in the folder.',
  changing: 'Changing access…',
  tryAgain: 'Try again',
  confirmRetry: 'Confirm trying again',
  dontRetry: "Don't try again",
  retryQuestion:
    "Try again? Turning off a document's link now also removes {{people}} added to it since the first try, and anyone added before it runs.",
  loadingAccess: 'Loading who has access',
  off: 'Off',
  offAll: { other: 'Off on all {{count}} items' },
  onCoverage: 'On · {{items}}',
  removed: 'Removed {{name}} from {{items}}.',
  linkOffRemoved:
    'Turned off link sharing on {{items}} and removed {{people}} added directly.',
  linkTurnedOff: 'Turned off link sharing on {{items}}.',
  teamTurnedOff: 'Turned off team access on {{items}}.',
  restricted: 'Restricted access to {{items}}.',
  changeFailed: {
    other: "Couldn't finish changing {{count}} of {{total}} items: {{names}}.",
  },
  ownerOnly: 'Only their owner can change who has them.',
  addedSince: {
    one: 'People were added to {{names}} since, so it was left as is.',
    other: 'People were added to {{names}} since, so they were left as is.',
  },
  done: 'Done',
};
