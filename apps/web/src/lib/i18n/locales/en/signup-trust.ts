/**
 * The security and permissions reading below the signup slides. `Q` and `A`
 * are a question and its answer; tags mark the words that link to evidence.
 */
export default {
  kickerSecurity: 'Security & privacy',
  kickerGoogle: 'Google account connection',
  titleGoogle: 'Email and calendar permissions',
  titleSecurity: 'Data protection',
  kickerImap: 'Email account connection',
  kickerMicrosoft: 'Google or Microsoft account connection',
  imapHeading: 'Connecting with IMAP',
  imapMailOnly:
    'IMAP connects your mailbox for reading, sending, and organizing email in Macro. It does not connect calendars, and you can skip it for now or disconnect anytime in Settings.',
  imapServers:
    'Macro looks up your mail provider’s IMAP and SMTP server settings for you to confirm before connecting. Your password or app-specific password is encrypted at rest and deleted when you disconnect.',
  securityStorage:
    'Macro stores your workspace content to provide the service. We do not sell your data.',
  securityEncryption:
    'Your data is encrypted in transit and at rest. Production access is restricted to authorized engineering staff. Development runs in a separate environment.',
  securityAudits:
    'Macro is open source. Our security program includes independent audits and penetration testing. The FAQs below link to our code, security information, and data policies.',
  googleAccess:
    'Macro requests Google account access to read, send, and organize email and manage connected calendars. Google lists the permissions before you approve the connection.',
  googleApproval:
    'Macro’s email agents show you the draft and ask for your approval before sending.',
  googleSignIn:
    'You sign in through Google. Macro does not receive your Google password. Your Macro sign-in stays the same; adding a personal account is optional. You can disconnect in Macro’s Settings or revoke access from your Google account.',
  microsoftHeading: 'Continuing with Microsoft',
  microsoftIdentity:
    'Signing in with Microsoft asks only for your identity: your name, email address, and Microsoft account ID. It doesn’t give Macro your mail or calendar.',
  microsoftConsent:
    'Outlook mail and calendar access is a separate Microsoft consent that follows sign-in. Microsoft lists those permissions before you approve, and you can skip it and connect later.',
  microsoftPassword:
    'Macro does not receive your Microsoft password. You can disconnect Outlook in Macro’s Settings or remove Macro’s access from your Microsoft account.',
  faq: 'Frequently asked questions',
  moreDetail:
    'More detail in our <privacy>Privacy Policy</privacy> and <trust>Trust Center</trust>.',
  backToSetup: 'Back to setup',
  googlePermissionsQ: 'Why does Google ask for these permissions?',
  googlePermissionsA:
    'Gmail access lets Macro read, send, organize, and move messages to trash. Contacts help suggest recipients; mail settings support your signature and filters. When you connect Calendar, its permissions let Macro show your calendars and create or update events. Google shows the exact permissions before you approve.',
  googlePasswordQ: 'Does Macro get my Google password?',
  googlePasswordA:
    'No. You sign in and approve access on Google. Google gives Macro authorization for the permissions you approve; your Google password stays with Google.',
  googleTrainingQ: 'Is my email used to train AI?',
  googleTrainingA:
    'Data received through Google Workspace APIs is not used to develop or train generalized AI models. Macro also maintains zero data retention agreements with OpenAI and Anthropic for model processing.',
  googleRevokeQ: 'How do I revoke access?',
  googleRevokeA:
    'You can disconnect in Macro’s Settings or revoke access from your Google account. Revoking access and deleting data already stored in Macro are separate actions. You can request account and data deletion as described in our <privacy>Privacy Policy</privacy>.',
  microsoftSharesQ: 'What does Microsoft sign-in share with Macro?',
  microsoftSharesA:
    'Only your identity: your name, email address, and Microsoft account ID. Microsoft may describe this as signing you in, viewing your basic profile, and keeping that access. Sign-in alone doesn’t give Macro your mail or calendar.',
  outlookPermissionsQ: 'Why does Outlook ask for more permissions?',
  outlookPermissionsA:
    'After you sign in, Macro asks Microsoft separately for Outlook access. Mail access lets Macro read, send, and organize messages; contacts help suggest recipients; mailbox settings support your inbox rules and time zone; calendar access lets Macro show your calendars and create or update events. Microsoft shows the exact permissions before you approve, and you can skip this step and connect later in Settings.',
  microsoftAdminQ: 'What if my organization needs an admin to approve Macro?',
  microsoftAdminA:
    'Some work and school accounts let only an administrator approve apps. If that stops Microsoft sign-in, continue with your email instead. If it stops the Outlook connection, skip it for now; your Macro account still works, and you can connect once an admin approves.',
  imapAccessQ: 'What does connecting over IMAP access?',
  imapAccessA:
    'IMAP connects your email only — Macro uses it to read, send, and organize messages in your mailbox, without calendar access. Agents ask for your approval before sending email.',
  imapPasswordQ: 'How is my IMAP password stored?',
  imapPasswordA:
    'When your mail provider supports app-specific passwords, use one instead of your main password. Macro encrypts IMAP and SMTP credentials at rest with dedicated keys and removes them immediately if you disconnect in Settings.',
  retentionQ: 'What does zero data retention mean?',
  retentionA:
    'When you use an agent, information needed for your request is processed by its model provider. Our agreements with OpenAI and Anthropic provide zero data retention and no training on that data. This concerns model processing: Macro still stores the workspace content needed to provide the service.',
  productionAccessQ: 'Who can access production data?',
  productionAccessA:
    'Production access is restricted to authorized engineering staff, and development runs in a separate environment. Personnel who process customer data are bound by confidentiality obligations.',
  evidenceQ: 'Can my team review the security evidence?',
  evidenceA:
    'Yes. Our security program includes SOC 2, ISO 27001, and Google CASA Tier 2, with external audits and penetration testing. Visit our <trust>Trust Center</trust> for security information. Our <dpa>Data Processing Agreement</dpa> describes confidentiality, safeguards, subprocessors, and data return or deletion.',
  openSourceQ: 'Is Macro open source?',
  openSourceA:
    'Macro is open source: you can inspect our <code>code on GitHub</code>.',
};
