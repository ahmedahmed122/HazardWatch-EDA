import type {
  ActionStatus,
  EvalStage,
  Language,
  RiskCategory,
  RiskStatus,
  UserRole,
} from '../types/risk';

export const APP_NAME = 'HazardWatch';
export const DEFAULT_ORG_NAME_EN = 'HazardWatch — Egyptian Drug Authority';
export const DEFAULT_ORG_NAME_AR = 'HazardWatch — هيئة الدواء المصرية';

export interface Translations {
  appName: string;
  appSubtitle: string;
  switchLanguage: string;
  nav: {
    dashboard: string;
    addRisk: string;
    admin: string;
    signOut: string;
    evaluatorIdentityTitle: string;
    evaluatorIdentityHint: string;
    yourNameLabel: string;
    yourNamePlaceholder: string;
    yourDepartmentLabel: string;
    saveIdentityBtn: string;
  };
  auth: {
    signInTitle: string;
    signInSubtitle: string;
    signUpTitle: string;
    signUpSubtitle: string;
    forgotTitle: string;
    forgotSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    departmentLabel: string;
    departmentPlaceholder: string;
    signInBtn: string;
    createAccountBtn: string;
    sendResetBtn: string;
    continueWithGoogle: string;
    orDivider: string;
    forgotPasswordLink: string;
    noAccountPrompt: string;
    haveAccountPrompt: string;
    backToSignIn: string;
    resetEmailSent: string;
    firstAdminNote: string;
    restrictedNotice: string;
    errors: {
      invalidEmail: string;
      passwordTooShort: string;
      nameRequired: string;
      invalidCredentials: string;
      emailInUse: string;
      operationNotAllowed: string;
      popupClosed: string;
      networkError: string;
      generic: string;
    };
  };
  pending: {
    title: string;
    subtitle: string;
    accountDetails: string;
    email: string;
    department: string;
    status: string;
    statusWaiting: string;
    contactAdmin: string;
    signOut: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    kpiActive: string;
    kpiCritical: string;
    kpiHigh: string;
    kpiOverdue: string;
    stopWorkTitle: string;
    stopWorkBody: string;
    stopWorkAction: string;
    matrixTitle: string;
    matrixSubtitle: string;
    toggleAverage: string;
    toggleInitial: string;
    toggleCurrent: string;
    severityAxis: string;
    likelihoodAxis: string;
    activeFilterCell: string;
    clearCellFilter: string;
    registerTitle: string;
    searchPlaceholder: string;
    allDepartments: string;
    allCategories: string;
    allStatuses: string;
    allTiers: string;
    exportCsv: string;
    printReport: string;
    seedSampleData: string;
    seedingData: string;
    emptyTitle: string;
    emptyBody: string;
    emptyFilteredTitle: string;
    emptyFilteredBody: string;
    clearFilters: string;
    colCode: string;
    colTitle: string;
    colDepartment: string;
    colTeamAvg: string;
    colScoreTransition: string;
    colStatus: string;
    colNextReview: string;
    colAction: string;
    viewDetails: string;
    overdueTag: string;
    evaluatorsSingular: string;
    evaluatorsPlural: string;
    printHeaderTitle: string;
    printGeneratedAt: string;
    printTotalRecords: string;
    reportModalTitle: string;
    downloadPdfBtn: string;
    downloadingPdfBtn: string;
    printNowBtn: string;
    pdfSuccessMsg: string;
    pdfErrorMsg: string;
    printHintNote: string;
    singleRiskReportTitle: string;
    duplicateCodesTitle: string;
    duplicateCodesBody: string;
    fixDuplicateCodesBtn: string;
    fixingDuplicateCodesBtn: string;
    duplicateCodesFixedToast: string;
  };
  addRisk: {
    title: string;
    subtitle: string;
    hazardSection: string;
    riskTitle: string;
    riskTitlePlaceholder: string;
    description: string;
    descriptionPlaceholder: string;
    department: string;
    location: string;
    locationPlaceholder: string;
    category: string;
    nextReviewDate: string;
    sitePhoto: string;
    sitePhotoHint: string;
    uploadPhoto: string;
    removePhoto: string;
    scoringSection: string;
    formulaHint: string;
    peopleSeverityTitle: string;
    propertySeverityTitle: string;
    finalSeverityComputed: string;
    likelihoodTitle: string;
    previewTitle: string;
    previewScore: string;
    previewFinalSev: string;
    previewLikelihood: string;
    stopWorkWarning: string;
    initialActionSection: string;
    initialActionHint: string;
    controlMeasure: string;
    controlMeasurePlaceholder: string;
    assignedTo: string;
    assignedToPlaceholder: string;
    dueDate: string;
    controlTypeLabel: string;
    suggestedControlsTitle: string;
    useSuggestionBtn: string;
    codeAutoAssignedHint: string;
    submitBtn: string;
    submittingBtn: string;
    cancelBtn: string;
    validationRequired: string;
    photoErrorFormat: string;
    photoErrorSize: string;
  };
  detail: {
    backToDashboard: string;
    reportedBy: string;
    location: string;
    department: string;
    category: string;
    nextReview: string;
    statusLabel: string;
    closeRestrictedHint: string;
    editDetails: string;
    saveDetails: string;
    deleteRisk: string;
    confirmDeleteTitle: string;
    confirmDeleteBody: string;
    progressionTitle: string;
    initialRisk: string;
    currentRisk: string;
    reductionLabel: string;
    unchangedLabel: string;
    increasedLabel: string;
    sitePhotoTitle: string;
    noPhoto: string;
    actionsTitle: string;
    addActionBtn: string;
    noActions: string;
    controlMeasure: string;
    assignedTo: string;
    dueDate: string;
    actionStatus: string;
    evidencePhoto: string;
    uploadEvidence: string;
    viewEvidence: string;
    markCompleted: string;
    reopenAction: string;
    saveAction: string;
    auditTitle: string;
    logReEvalBtn: string;
    reEvalModalTitle: string;
    stageLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    newNextReviewDate: string;
    submitReEval: string;
    evaluatedBy: string;
    peopleShort: string;
    propertyShort: string;
    finalSevShort: string;
    likelihoodShort: string;
    closedLockNotice: string;
    teamSectionTitle: string;
    teamSectionSubtitle: string;
    teamAvgScoreLabel: string;
    teamEvaluatorsLabel: string;
    avgPeopleLabel: string;
    avgPropertyLabel: string;
    avgFinalSevLabel: string;
    avgLikelihoodLabel: string;
    submitMyRatingBtn: string;
    updateMyRatingBtn: string;
    ratingModalTitle: string;
    ratingModalSubtitle: string;
    ratingNotesLabel: string;
    ratingNotesPlaceholder: string;
    saveRatingBtn: string;
    noTeamRatings: string;
    colEvaluator: string;
    colPeople: string;
    colProperty: string;
    colFinalSev: string;
    colLikelihood: string;
    colScore: string;
    colDate: string;
    yourRatingBadge: string;
    ratingSavedToast: string;
    riskCreatedToast: string;
    saveErrorBanner: string;
    loadErrorBanner: string;
    riskNotFoundTitle: string;
    howToMitigateTitle: string;
    howToMitigateSubtitle: string;
    showGuideBtn: string;
    hideGuideBtn: string;
    addToActionPlanBtn: string;
    addedToPlanTag: string;
    controlTypeLabel: string;
    evaluateAfterControlsBtn: string;
    beforeControlsLabel: string;
    afterControlsLabel: string;
    controlsAppliedLabel: string;
    controlStatusControlled: string;
    controlStatusReduced: string;
    controlStatusPendingEval: string;
    controlStatusUnchanged: string;
    controlStatusIncreased: string;
    readyToEvaluateHint: string;
    reviewerEvalHint: string;
    appliedControlsInModalTitle: string;
    noCompletedControlsYet: string;
    beforeVsAfterPreviewTitle: string;
    optionalStatusUpdateLabel: string;
    keepCurrentStatusOption: string;
    reEvalSavedToast: string;
  };
  admin: {
    title: string;
    subtitle: string;
    tabUsers: string;
    tabBranding: string;
    pendingBadge: string;
    usersTitle: string;
    usersSubtitle: string;
    colUser: string;
    colDepartment: string;
    colRole: string;
    colApproval: string;
    colActions: string;
    approved: string;
    pending: string;
    approveBtn: string;
    revokeBtn: string;
    youLabel: string;
    brandingTitle: string;
    brandingSubtitle: string;
    orgNameEn: string;
    orgNameAr: string;
    logoSection: string;
    logoHint: string;
    uploadLogo: string;
    resetLogo: string;
    autoApproveLabel: string;
    autoApproveHint: string;
    departmentsTitle: string;
    departmentsHint: string;
    addDepartmentPlaceholder: string;
    addDepartmentBtn: string;
    saveBrandingBtn: string;
    savedSuccess: string;
    backupTitle: string;
    backupHint: string;
    exportBackupBtn: string;
    importBackupBtn: string;
    backupImportedToast: string;
    backupImportError: string;
  };
  roles: Record<UserRole, string>;
  statuses: Record<RiskStatus, string>;
  categories: Record<RiskCategory, string>;
  stages: Record<EvalStage, string>;
  actionStatuses: Record<ActionStatus, string>;
  common: {
    loading: string;
    cancel: string;
    save: string;
    delete: string;
    close: string;
    risksUnit: string;
    errorOccurred: string;
    retry: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'HazardWatch',
    appSubtitle: 'Risk Assessment, Mitigation & Control Monitoring',
    switchLanguage: 'العربية',
    nav: {
      dashboard: 'Dashboard',
      addRisk: 'Add Risk',
      admin: 'Settings',
      signOut: 'Sign Out',
      evaluatorIdentityTitle: 'Your Name & Department',
      evaluatorIdentityHint: 'Saved in this browser to label your risk reports and team evaluations (no sign-in required).',
      yourNameLabel: 'Your Name',
      yourNamePlaceholder: 'e.g., Dr. Sara Mahmoud',
      yourDepartmentLabel: 'Department',
      saveIdentityBtn: 'Save Name',
    },
    auth: {
      signInTitle: 'Sign in to HazardWatch',
      signInSubtitle: 'Authorized HazardWatch personnel access only',
      signUpTitle: 'Create an account',
      signUpSubtitle: 'Register to report and monitor workplace risks',
      forgotTitle: 'Reset password',
      forgotSubtitle: 'Enter your email address to receive a password reset link',
      emailLabel: 'Work Email',
      emailPlaceholder: 'name@organization.gov',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Dr. Ahmed Hassan',
      departmentLabel: 'Department',
      departmentPlaceholder: 'Select or enter department',
      signInBtn: 'Sign In',
      createAccountBtn: 'Create Account',
      sendResetBtn: 'Send Reset Link',
      continueWithGoogle: 'Sign in with Google',
      orDivider: 'or continue with email',
      forgotPasswordLink: 'Forgot password?',
      noAccountPrompt: 'Need an account? Create one',
      haveAccountPrompt: 'Already have an account? Sign in',
      backToSignIn: 'Back to Sign In',
      resetEmailSent: 'Password reset instructions have been sent to your email address.',
      firstAdminNote: 'The first account created in an empty workspace is automatically granted Administrator access.',
      restrictedNotice: 'Internal risk records are protected. New accounts require Admin approval before access is granted.',
      errors: {
        invalidEmail: 'Please enter a valid email address.',
        passwordTooShort: 'Password must be at least 6 characters.',
        nameRequired: 'Please enter your full name.',
        invalidCredentials: 'Incorrect email or password. Please verify and try again.',
        emailInUse: 'An account with this email already exists.',
        operationNotAllowed: 'Email/Password sign-in is not yet enabled in Firebase Console. Use Google Sign-In or enable Email/Password under Authentication → Sign-in method.',
        popupClosed: 'Google sign-in popup was closed before completing.',
        networkError: 'Network error. Please check your connection and try again.',
        generic: 'Authentication failed. Please try again.',
      },
    },
    pending: {
      title: 'Account Pending Admin Approval',
      subtitle: 'Your account has been created, but an Administrator must approve your access before you can view or submit risk records.',
      accountDetails: 'Registered Profile',
      email: 'Email',
      department: 'Department',
      status: 'Access Status',
      statusWaiting: 'Waiting for Administrator Approval',
      contactAdmin: 'Please notify your HazardWatch Administrator to approve your account in the Admin Panel.',
      signOut: 'Sign Out',
    },
    dashboard: {
      title: 'HazardWatch — Risk Assessment & Monitoring',
      subtitle: 'Live 5×5 risk matrix, mitigation controls, and post-control residual risk tracking',
      kpiActive: 'Active Risks',
      kpiCritical: 'Critical Alerts (16–25)',
      kpiHigh: 'High Priority (12–15)',
      kpiOverdue: 'Overdue Follow-Ups',
      stopWorkTitle: 'Critical Stop-Work Alert — Operation Not Permissible',
      stopWorkBody: 'open risk(s) currently sit in the Red zone (16–25). Immediate engineering or administrative controls are mandatory before work may continue.',
      stopWorkAction: 'Filter Critical Risks',
      matrixTitle: '5×5 Risk Assessment Color Map',
      matrixSubtitle: 'Click any cell to filter the risk register below. Risk Level = Final Severity × Likelihood.',
      toggleAverage: 'Team Average',
      toggleInitial: 'Before Controls',
      toggleCurrent: 'After Controls',
      severityAxis: 'Severity (Final)',
      likelihoodAxis: 'Likelihood',
      activeFilterCell: 'Filtered by matrix cell',
      clearCellFilter: 'Clear Cell Filter',
      registerTitle: 'Risk Register',
      searchPlaceholder: 'Search by code, title, location, or department...',
      allDepartments: 'All Departments',
      allCategories: 'All Categories',
      allStatuses: 'All Statuses',
      allTiers: 'All Risk Tiers',
      exportCsv: 'Export CSV',
      printReport: 'Print / PDF Report',
      seedSampleData: 'Load 6 Sample Risks',
      seedingData: 'Loading samples...',
      emptyTitle: 'No risks recorded yet',
      emptyBody: 'Start by logging your first workplace hazard assessment, or load 6 sample risks to explore the matrix and mitigation workflow.',
      emptyFilteredTitle: 'No matching risks found',
      emptyFilteredBody: 'Try adjusting your search text, dropdown filters, or active matrix cell selection.',
      clearFilters: 'Reset All Filters',
      colCode: 'Code',
      colTitle: 'Hazard & Location',
      colDepartment: 'Department',
      colTeamAvg: 'Team Avg',
      colScoreTransition: 'Before → After',
      colStatus: 'Status',
      colNextReview: 'Next Review',
      colAction: 'Action',
      viewDetails: 'Mitigate & Evaluate',
      overdueTag: 'Overdue',
      evaluatorsSingular: 'evaluator',
      evaluatorsPlural: 'evaluators',
      printHeaderTitle: 'HazardWatch Risk Assessment & Control Summary',
      printGeneratedAt: 'Generated on',
      printTotalRecords: 'Records included',
      reportModalTitle: 'HazardWatch — Print & PDF Report Preview',
      downloadPdfBtn: 'Download PDF',
      downloadingPdfBtn: 'Generating PDF...',
      printNowBtn: 'Print',
      pdfSuccessMsg: 'PDF report downloaded successfully.',
      pdfErrorMsg: 'Could not generate PDF. Please try again.',
      printHintNote: 'Use "Download PDF" to save a high-resolution A4 PDF file directly (recommended inside embedded windows).',
      singleRiskReportTitle: 'HazardWatch — Risk Mitigation & Control Dossier',
      duplicateCodesTitle: 'Duplicate risk codes detected',
      duplicateCodesBody: 'Earlier records shared the same risk code (e.g. RSK-1001). New risks now use an atomic database counter, and an Admin can automatically assign unique codes to existing duplicates below.',
      fixDuplicateCodesBtn: 'Renumber Duplicates Automatically',
      fixingDuplicateCodesBtn: 'Renumbering...',
      duplicateCodesFixedToast: 'Duplicate risk codes have been updated to unique sequential codes.',
    },
    addRisk: {
      title: 'Add & Evaluate New Risk',
      subtitle: 'Document the hazard and calculate its initial 5×5 risk score using People and Property & Environment scales.',
      hazardSection: '1. Hazard Identification',
      riskTitle: 'Hazard Title',
      riskTitlePlaceholder: 'e.g., Unlabeled solvent drums near ignition source',
      description: 'Hazard Description & Existing Conditions',
      descriptionPlaceholder: 'Describe the activity, potential incident scenario, and existing controls...',
      department: 'Department',
      location: 'Exact Location / Area',
      locationPlaceholder: 'e.g., Building B — Chemical Store Room 2',
      category: 'Hazard Category',
      nextReviewDate: 'Next Review Date',
      sitePhoto: 'Site Photo (Optional)',
      sitePhotoHint: 'JPG, PNG, or WebP — automatically compressed under 250KB.',
      uploadPhoto: 'Upload Site Photo',
      removePhoto: 'Remove Photo',
      scoringSection: '2. Initial 5×5 Risk Evaluation',
      formulaHint: 'Final Severity = Higher of (People, Property & Environment) · Risk Level = Final Severity × Likelihood',
      peopleSeverityTitle: 'People Severity (1–5)',
      propertySeverityTitle: 'Property & Environment Severity (1–5)',
      finalSeverityComputed: 'Computed Final Severity',
      likelihoodTitle: 'Likelihood of Occurrence (1–5)',
      previewTitle: 'Live Risk Score Preview',
      previewScore: 'Risk Level',
      previewFinalSev: 'Final Severity',
      previewLikelihood: 'Likelihood',
      stopWorkWarning: 'STOP WORK REQUIRED: Score is 16–25 (Operation not permissible). Immediate containment and escalation are mandatory.',
      initialActionSection: '3. Initial Mitigation Action (Optional)',
      initialActionHint: 'Optionally assign an immediate control measure saved atomically with this risk.',
      controlMeasure: 'Control Measure',
      controlMeasurePlaceholder: 'e.g., Relocate flammable drums to ventilated fire-rated cabinet',
      assignedTo: 'Assigned Owner',
      assignedToPlaceholder: 'e.g., Eng. Sara Mahmoud',
      dueDate: 'Due Date',
      controlTypeLabel: 'Control Hierarchy Level',
      suggestedControlsTitle: 'Recommended controls for this hazard category',
      useSuggestionBtn: 'Use',
      codeAutoAssignedHint: 'Unique code assigned automatically on save',
      submitBtn: 'Submit Risk Assessment',
      submittingBtn: 'Saving Assessment...',
      cancelBtn: 'Cancel',
      validationRequired: 'Please complete the required fields: Title, Department, Location, and Next Review Date.',
      photoErrorFormat: 'Unsupported file format. Please upload PNG, JPG, or WebP.',
      photoErrorSize: 'Image could not be compressed under the size limit. Please choose a smaller image.',
    },
    detail: {
      backToDashboard: 'Back to Dashboard',
      reportedBy: 'Reported by',
      location: 'Location',
      department: 'Department',
      category: 'Category',
      nextReview: 'Next Review',
      statusLabel: 'Risk Status',
      closeRestrictedHint: 'Only Reviewers and Administrators can close a risk.',
      editDetails: 'Edit Details',
      saveDetails: 'Save Changes',
      deleteRisk: 'Delete Risk',
      confirmDeleteTitle: 'Delete Risk Record',
      confirmDeleteBody: 'This permanently deletes the risk record along with its evaluation audit history and mitigation actions. This cannot be undone.',
      progressionTitle: 'Control Effectiveness (Before Controls → After Controls)',
      initialRisk: 'Before Controls (Initial)',
      currentRisk: 'After Controls (Residual)',
      reductionLabel: 'Risk reduced by',
      unchangedLabel: 'Awaiting post-control reduction',
      increasedLabel: 'Risk increased by',
      sitePhotoTitle: 'Site Inspection Photo',
      noPhoto: 'No site photo attached.',
      actionsTitle: 'Mitigation Plan & Applied Controls',
      addActionBtn: 'Add Control Measure',
      noActions: 'No mitigation actions recorded yet. Pick from the recommended controls above or add a custom control.',
      controlMeasure: 'Control Measure',
      assignedTo: 'Assigned Owner',
      dueDate: 'Due Date',
      actionStatus: 'Status',
      evidencePhoto: 'Completion Evidence Photo',
      uploadEvidence: 'Upload Proof Photo',
      viewEvidence: 'View Proof',
      markCompleted: 'Mark Control Applied',
      reopenAction: 'Reopen',
      saveAction: 'Save Control',
      auditTitle: 'Post-Control Re-Evaluation History',
      logReEvalBtn: 'Evaluate After Controls',
      reEvalModalTitle: 'Evaluate Risk After Applying Mitigation Controls',
      stageLabel: 'Evaluation Stage',
      notesLabel: 'Control Verification & Residual Risk Justification',
      notesPlaceholder: 'Document which controls are now active on site and why Severity or Likelihood decreased...',
      newNextReviewDate: 'Next Monitoring Review Date',
      submitReEval: 'Save Post-Control Evaluation',
      evaluatedBy: 'Evaluated by',
      peopleShort: 'People',
      propertyShort: 'Property',
      finalSevShort: 'Final Sev',
      likelihoodShort: 'Likelihood',
      closedLockNotice: 'This risk is closed. Only an Administrator can reopen or modify a closed risk.',
      teamSectionTitle: 'Team Risk Evaluations & Consensus Average',
      teamSectionSubtitle: 'Multiple team members can submit independent evaluations (enter any name) and the average risk score updates automatically.',
      teamAvgScoreLabel: 'Average Risk Score',
      teamEvaluatorsLabel: 'Total Evaluators',
      avgPeopleLabel: 'Avg People Severity',
      avgPropertyLabel: 'Avg Property Severity',
      avgFinalSevLabel: 'Avg Final Severity',
      avgLikelihoodLabel: 'Avg Likelihood',
      submitMyRatingBtn: 'Submit Team Evaluation',
      updateMyRatingBtn: 'Add / Update Evaluation',
      ratingModalTitle: 'Submit Independent Risk Evaluation',
      ratingModalSubtitle: 'Saved locally in your browser and immediately factored into the team consensus average. Enter another teammate’s name to record additional ratings.',
      ratingNotesLabel: 'Assessment Notes (Optional)',
      ratingNotesPlaceholder: 'Add field observations or justification for your severity and likelihood scores...',
      saveRatingBtn: 'Save My Evaluation',
      noTeamRatings: 'No individual team evaluations recorded yet. Be the first to evaluate this risk.',
      colEvaluator: 'Evaluator',
      colPeople: 'People',
      colProperty: 'Property',
      colFinalSev: 'Final Sev',
      colLikelihood: 'Likelihood',
      colScore: 'Score',
      colDate: 'Updated',
      yourRatingBadge: 'You',
      ratingSavedToast: 'Your evaluation was saved and the team average has been recalculated.',
      riskCreatedToast: 'Risk assessment saved successfully with a unique sequential code.',
      saveErrorBanner: 'Could not save changes to the database. Please check your permissions and try again.',
      loadErrorBanner: 'Could not load risk records from the database.',
      riskNotFoundTitle: 'Loading risk record...',
      howToMitigateTitle: 'How to Mitigate This Risk (Hierarchy of Controls)',
      howToMitigateSubtitle: 'Ordered from most effective (Elimination) to last line of defense (PPE). Click "+ Add to Plan" to assign any control measure.',
      showGuideBtn: 'Show Mitigation Guide',
      hideGuideBtn: 'Hide Guide',
      addToActionPlanBtn: '+ Add to Plan',
      addedToPlanTag: 'In Plan',
      controlTypeLabel: 'Control Type',
      evaluateAfterControlsBtn: 'Evaluate After Controls (Residual)',
      beforeControlsLabel: 'Before Controls',
      afterControlsLabel: 'After Controls',
      controlsAppliedLabel: 'Controls Applied',
      controlStatusControlled: 'Controlled (Acceptable)',
      controlStatusReduced: 'Reduced — Continue Monitoring',
      controlStatusPendingEval: 'Pending Post-Control Evaluation',
      controlStatusUnchanged: 'Controls Insufficient — Re-Evaluate',
      controlStatusIncreased: 'Risk Escalated — Immediate Action',
      readyToEvaluateHint: 'Controls have been applied. Run a Post-Control Evaluation to verify the new residual risk score.',
      reviewerEvalHint: 'Reviewers & Admins can mark controls applied and log the official Post-Control Residual Evaluation.',
      appliedControlsInModalTitle: 'Mitigation Controls Currently Recorded',
      noCompletedControlsYet: 'No controls are marked Completed yet — you can still record a Follow-Up evaluation or mark controls complete first.',
      beforeVsAfterPreviewTitle: 'Before Controls → After Controls Comparison',
      optionalStatusUpdateLabel: 'Update Risk Status After Evaluation',
      keepCurrentStatusOption: 'Keep current status',
      reEvalSavedToast: 'Post-control residual evaluation saved successfully.',
    },
    admin: {
      title: 'Settings & Branding',
      subtitle: 'Customize organization name, custom logo, and managed department lists.',
      tabUsers: 'Users & Approvals',
      tabBranding: 'Branding, Logo & Departments',
      pendingBadge: 'pending',
      usersTitle: 'Team Members & Access Approvals',
      usersSubtitle: 'Approve new registrations, revoke unauthorized access, and assign Reporter, Reviewer, or Admin roles.',
      colUser: 'User',
      colDepartment: 'Department',
      colRole: 'Role',
      colApproval: 'Access',
      colActions: 'Actions',
      approved: 'Approved',
      pending: 'Pending Approval',
      approveBtn: 'Approve',
      revokeBtn: 'Revoke',
      youLabel: 'You',
      brandingTitle: 'Organization Branding & Custom Logo',
      brandingSubtitle: 'Displayed on the top navigation bar, printed PDF reports, and browser tab favicon.',
      orgNameEn: 'Organization Name (English)',
      orgNameAr: 'Organization Name (Arabic)',
      logoSection: 'Organization Logo',
      logoHint: 'PNG, JPG, or SVG — automatically resized to stay under 200KB.',
      uploadLogo: 'Upload Custom Logo',
      resetLogo: 'Use Default Shield Fallback',
      autoApproveLabel: 'Auto-approve new user registrations',
      autoApproveHint: 'When disabled (recommended), new signups wait on the Pending Approval screen until manually approved.',
      departmentsTitle: 'Managed Department List',
      departmentsHint: 'Departments shown in the Add Risk and Dashboard filter dropdowns.',
      addDepartmentPlaceholder: 'Enter new department name...',
      addDepartmentBtn: 'Add',
      saveBrandingBtn: 'Save Branding Settings',
      savedSuccess: 'Branding settings saved and applied.',
      backupTitle: 'Local Storage Backup (JSON)',
      backupHint: 'All risks, evaluations, controls, and branding are saved in this browser. Export a backup file anytime to move or share your register.',
      exportBackupBtn: 'Export JSON Backup',
      importBackupBtn: 'Import JSON Backup',
      backupImportedToast: 'Workspace backup restored successfully.',
      backupImportError: 'Invalid backup file. Please choose a valid HazardWatch JSON export.',
    },
    roles: {
      reporter: 'Reporter',
      reviewer: 'Reviewer',
      admin: 'Admin',
    },
    statuses: {
      open: 'Open',
      in_progress: 'In Progress',
      monitoring: 'Monitoring',
      closed: 'Closed',
    },
    categories: {
      Electrical: 'Electrical',
      Chemical: 'Chemical',
      Mechanical: 'Mechanical',
      Fire: 'Fire',
      Ergonomic: 'Ergonomic',
      Environmental: 'Environmental',
      Other: 'Other',
    },
    stages: {
      initial: 'Initial Assessment',
      followup: 'Follow-Up Review',
      residual: 'Residual Risk Verification',
    },
    actionStatuses: {
      pending: 'Pending',
      in_progress: 'In Progress',
      completed: 'Completed',
    },
    common: {
      loading: 'Loading...',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      close: 'Close',
      risksUnit: 'risks',
      errorOccurred: 'An error occurred',
      retry: 'Reload',
    },
  },
  ar: {
    appName: 'HazardWatch',
    appSubtitle: 'نظام تقييم المخاطر وتطبيق التحكم والمتابعة',
    switchLanguage: 'English',
    nav: {
      dashboard: 'لوحة المتابعة',
      addRisk: 'إضافة خطر',
      admin: 'الإعدادات',
      signOut: 'تسجيل الخروج',
      evaluatorIdentityTitle: 'الاسم والقسم (للتقييمات)',
      evaluatorIdentityHint: 'يُحفظ في هذا المتصفح لتوثيق اسمك في تقارير وتقييمات المخاطر دون الحاجة لتسجيل الدخول.',
      yourNameLabel: 'الاسم',
      yourNamePlaceholder: 'مثال: د. سارة محمود',
      yourDepartmentLabel: 'القسم',
      saveIdentityBtn: 'حفظ الاسم',
    },
    auth: {
      signInTitle: 'تسجيل الدخول إلى HazardWatch',
      signInSubtitle: 'الدخول مقتصر على أعضاء فريق HazardWatch المعتمدين',
      signUpTitle: 'إنشاء حساب جديد',
      signUpSubtitle: 'سجّل للإبلاغ عن مخاطر بيئة العمل ومتابعتها',
      forgotTitle: 'استعادة كلمة المرور',
      forgotSubtitle: 'أدخل بريدك الإلكتروني لاستلام رابط إعادة تعيين كلمة المرور',
      emailLabel: 'البريد الإلكتروني للعمل',
      emailPlaceholder: 'name@organization.gov',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: 'أدخل كلمة المرور',
      fullNameLabel: 'الاسم الكامل',
      fullNamePlaceholder: 'د. أحمد حسن',
      departmentLabel: 'القسم / الإدارة',
      departmentPlaceholder: 'اختر أو أدخل القسم',
      signInBtn: 'تسجيل الدخول',
      createAccountBtn: 'إنشاء الحساب',
      sendResetBtn: 'إرسال رابط الاستعادة',
      continueWithGoogle: 'تسجيل الدخول عبر Google',
      orDivider: 'أو المتابعة بالبريد الإلكتروني',
      forgotPasswordLink: 'نسيت كلمة المرور؟',
      noAccountPrompt: 'ليس لديك حساب؟ أنشئ حساباً جديداً',
      haveAccountPrompt: 'لديك حساب بالفعل؟ سجّل الدخول',
      backToSignIn: 'العودة إلى تسجيل الدخول',
      resetEmailSent: 'تم إرسال تعليمات إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.',
      firstAdminNote: 'أول حساب يتم إنشاؤه في قاعدة بيانات فارغة يُمنح تلقائياً صلاحية مدير النظام (Admin).',
      restrictedNotice: 'سجلات المخاطر محمية بالكامل. تتطلب الحسابات الجديدة موافقة مدير النظام قبل السماح بالدخول.',
      errors: {
        invalidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
        passwordTooShort: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
        nameRequired: 'يرجى إدخال الاسم الكامل.',
        invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
        emailInUse: 'هذا البريد الإلكتروني مسجل مسبقاً.',
        operationNotAllowed: 'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل بعد في Firebase Console. استخدم تسجيل الدخول عبر Google أو فعّل Email/Password من إعدادات Authentication.',
        popupClosed: 'تم إغلاق نافذة تسجيل الدخول عبر Google قبل الإكمال.',
        networkError: 'خطأ في الشبكة. يرجى التحقق من الاتصال والمحاولة مرة أخرى.',
        generic: 'فشل تسجيل الدخول. يرجى المحاولة مرة أخرى.',
      },
    },
    pending: {
      title: 'الحساب بانتظار موافقة مدير النظام',
      subtitle: 'تم إنشاء حسابك بنجاح، ولكن يجب على مدير النظام اعتماد حسابك قبل التمكن من عرض أو تسجيل بيانات المخاطر.',
      accountDetails: 'بيانات الحساب المسجل',
      email: 'البريد الإلكتروني',
      department: 'القسم',
      status: 'حالة الاعتماد',
      statusWaiting: 'قيد انتظار موافقة مدير النظام',
      contactAdmin: 'يرجى التواصل مع مدير نظام HazardWatch لاعتماد حسابك من لوحة الإدارة.',
      signOut: 'تسجيل الخروج',
    },
    dashboard: {
      title: 'HazardWatch — تقييم ومراقبة المخاطر',
      subtitle: 'مصفوفة المخاطر التفاعلية 5×5، إجراءات التحكم والتخفيف، وتقييم الخطر المتبقي بعد التحكم',
      kpiActive: 'المخاطر النشطة',
      kpiCritical: 'تنبيهات حرجة (16–25)',
      kpiHigh: 'أولوية عالية (12–15)',
      kpiOverdue: 'متابعات متأخرة',
      stopWorkTitle: 'تحذير حرج لإيقاف العمل — غير مسموح بالعمل',
      stopWorkBody: 'خطر/مخاطر مفتوحة تقع حالياً في المنطقة الحمراء (16–25). يجب تطبيق تدابير تحكم فورية قبل استمرار العمل.',
      stopWorkAction: 'عرض المخاطر الحرجة',
      matrixTitle: 'مصفوفة حساب مستوى الخطر (5×5)',
      matrixSubtitle: 'انقر على أي خلية لتصفية سجل المخاطر أدناه. مستوى الخطر = شدة الخطر النهائية × احتمالية الحدوث.',
      toggleAverage: 'متوسط الفريق',
      toggleInitial: 'قبل التحكم',
      toggleCurrent: 'بعد التحكم (المتبقي)',
      severityAxis: 'مدى / مستوى الخطورة',
      likelihoodAxis: 'احتمالية الحدوث',
      activeFilterCell: 'تصفية حسب خلية المصفوفة',
      clearCellFilter: 'إلغاء تصفية الخلية',
      registerTitle: 'سجل المخاطر',
      searchPlaceholder: 'ابحث بالرمز أو العنوان أو الموقع أو القسم...',
      allDepartments: 'جميع الأقسام',
      allCategories: 'جميع الفئات',
      allStatuses: 'جميع الحالات',
      allTiers: 'جميع مستويات الخطر',
      exportCsv: 'تصدير CSV',
      printReport: 'طباعة / حفظ PDF',
      seedSampleData: 'تحميل 6 مخاطر تجريبية',
      seedingData: 'جارٍ التحميل...',
      emptyTitle: 'لا توجد مخاطر مسجلة بعد',
      emptyBody: 'ابدأ بتسجيل أول تقييم خطر في بيئة العمل، أو قم بتحميل بيانات تجريبية إذا كنت مدير النظام.',
      emptyFilteredTitle: 'لا توجد نتائج مطابقة',
      emptyFilteredBody: 'جرّب تعديل نص البحث أو المرشحات أو إلغاء تحديد خلية المصفوفة.',
      clearFilters: 'إعادة ضبط المرشحات',
      colCode: 'الرمز',
      colTitle: 'الخطر والموقع',
      colDepartment: 'القسم',
      colTeamAvg: 'متوسط الفريق',
      colScoreTransition: 'قبل ← بعد التحكم',
      colStatus: 'الحالة',
      colNextReview: 'المراجعة القادمة',
      colAction: 'الإجراء',
      viewDetails: 'التحكم والتقييم',
      overdueTag: 'متأخر',
      evaluatorsSingular: 'مقيّم',
      evaluatorsPlural: 'مقيّمين',
      printHeaderTitle: 'تقرير ملخص تقييم ومتابعة المخاطر — HazardWatch',
      printGeneratedAt: 'تاريخ التقرير',
      printTotalRecords: 'عدد السجلات',
      reportModalTitle: 'HazardWatch — معاينة التقرير للطباعة أو التحميل بصيغة PDF',
      downloadPdfBtn: 'تحميل ملف PDF',
      downloadingPdfBtn: 'جارٍ إنشاء ملف PDF...',
      printNowBtn: 'طباعة',
      pdfSuccessMsg: 'تم تحميل ملف التقرير بصيغة PDF بنجاح.',
      pdfErrorMsg: 'تعذر إنشاء ملف PDF. يرجى المحاولة مرة أخرى.',
      printHintNote: 'استخدم زر "تحميل ملف PDF" لحفظ نسخة A4 عالية الدقة مباشرة على جهازك (موصى به).',
      singleRiskReportTitle: 'HazardWatch — بطاقة التحكم وتقييم الخطر',
      duplicateCodesTitle: 'تم اكتشاف رموز مخاطر مكررة',
      duplicateCodesBody: 'تشترك بعض السجلات السابقة في نفس الرمز (مثل RSK-1001). تستخدم المخاطر الجديدة الآن عدّاداً تسلسلياً فريداً في قاعدة البيانات، ويمكن لمدير النظام إعادة ترقيم المكررات تلقائياً.',
      fixDuplicateCodesBtn: 'إعادة ترقيم المكررات تلقائياً',
      fixingDuplicateCodesBtn: 'جارٍ إعادة الترقيم...',
      duplicateCodesFixedToast: 'تم تحديث رموز المخاطر المكررة بأرقام تسلسلية فريدة بنجاح.',
    },
    addRisk: {
      title: 'إضافة وتقييم خطر جديد',
      subtitle: 'وثّق الخطر واحسب مستواه الأولي وفق مقياس شدة الخطر (الناس والممتلكات) واحتمالية الحدوث.',
      hazardSection: '1. تعريف الخطر',
      riskTitle: 'عنوان الخطر',
      riskTitlePlaceholder: 'مثال: براميل مذيبات غير معنونة بالقرب من مصدر اشتعال',
      description: 'وصف الخطر والظروف الحالية',
      descriptionPlaceholder: 'اشرح النشاط وسيناريو الحادث المحتمل وتدابير التحكم القائمة حالياً...',
      department: 'القسم / الإدارة',
      location: 'الموقع التفصيلي',
      locationPlaceholder: 'مثال: المبنى ب — مخزن الكيماويات غرفة 2',
      category: 'تصنيف الخطر',
      nextReviewDate: 'تاريخ المراجعة القادمة',
      sitePhoto: 'صورة من الموقع (اختياري)',
      sitePhotoHint: 'JPG أو PNG أو WebP — يتم ضغطها تلقائياً لتبقى أقل من 250 كيلوبايت.',
      uploadPhoto: 'رفع صورة الموقع',
      removePhoto: 'حذف الصورة',
      scoringSection: '2. التقييم الأولي (مصفوفة 5×5)',
      formulaHint: 'شدة الخطر النهائية = القيمة الأعلى بين (الناس، الممتلكات والبيئة) · مستوى الخطر = الشدة النهائية × الاحتمالية',
      peopleSeverityTitle: 'شدة الخطر على الناس (1–5)',
      propertySeverityTitle: 'شدة الخطر على الممتلكات والبيئة (1–5)',
      finalSeverityComputed: 'شدة الخطر النهائية المحسوبة',
      likelihoodTitle: 'احتمالية حدوث الخطر (1–5)',
      previewTitle: 'معاينة فورية لمستوى الخطر',
      previewScore: 'مستوى الخطر',
      previewFinalSev: 'الشدة النهائية',
      previewLikelihood: 'الاحتمالية',
      stopWorkWarning: 'إيقاف فوري للعمل: الدرجة بين 16 و25 (غير مسموح بالعمل). يلزم اتخاذ تدابير احتواء فورية وتصعيد عاجل.',
      initialActionSection: '3. إجراء تحكم أولي (اختياري)',
      initialActionHint: 'يمكنك إضافة إجراء وقائي فوري يُحفظ بالتزامن مع تسجيل الخطر.',
      controlMeasure: 'إجراء التحكم / التخفيف',
      controlMeasurePlaceholder: 'مثال: نقل البراميل القابلة للاشتعال إلى خزانة مقاومة للحريق ومهواة',
      assignedTo: 'المسؤول عن التنفيذ',
      assignedToPlaceholder: 'مثال: م. سارة محمود',
      dueDate: 'تاريخ الاستحقاق',
      controlTypeLabel: 'مستوى هرم التحكم',
      suggestedControlsTitle: 'تدابير تحكم مقترحة لهذا التصنيف من المخاطر',
      useSuggestionBtn: 'استخدام',
      codeAutoAssignedHint: 'يتم تعيين رمز تسلسلي فريد تلقائياً عند الحفظ',
      submitBtn: 'حفظ تقييم الخطر',
      submittingBtn: 'جارٍ الحفظ...',
      cancelBtn: 'إلغاء',
      validationRequired: 'يرجى استكمال الحقول المطلوبة: عنوان الخطر، القسم، الموقع، وتاريخ المراجعة القادمة.',
      photoErrorFormat: 'صيغة الملف غير مدعومة. يرجى رفع صورة PNG أو JPG أو WebP.',
      photoErrorSize: 'تعذر ضغط الصورة تحت الحد الأقصى. يرجى اختيار صورة أصغر.',
    },
    detail: {
      backToDashboard: 'العودة إلى لوحة المتابعة',
      reportedBy: 'سُجّل بواسطة',
      location: 'الموقع',
      department: 'القسم',
      category: 'التصنيف',
      nextReview: 'المراجعة القادمة',
      statusLabel: 'حالة الخطر',
      closeRestrictedHint: 'يقتصر إغلاق المخاطر على المراجعين ومديري النظام.',
      editDetails: 'تعديل البيانات',
      saveDetails: 'حفظ التعديلات',
      deleteRisk: 'حذف الخطر',
      confirmDeleteTitle: 'تأكيد حذف سجل الخطر',
      confirmDeleteBody: 'سيتم حذف سجل الخطر نهائياً مع سجل التقييمات وإجراءات التخفيف المرتبطة به. لا يمكن التراجع عن هذا الإجراء.',
      progressionTitle: 'فعالية تدابير التحكم (قبل التحكم ← بعد تطبيق التحكم)',
      initialRisk: 'قبل التحكم (الأولي)',
      currentRisk: 'بعد التحكم (الخطر المتبقي)',
      reductionLabel: 'انخفض الخطر بمقدار',
      unchangedLabel: 'بانتظار التقييم بعد التحكم',
      increasedLabel: 'ارتفع الخطر بمقدار',
      sitePhotoTitle: 'صورة المعاينة الميدانية',
      noPhoto: 'لا توجد صورة ميدانية مرفقة.',
      actionsTitle: 'خطة التخفيف وإجراءات التحكم المطبقة',
      addActionBtn: 'إضافة إجراء تحكم',
      noActions: 'لم يتم تسجيل إجراءات تحكم بعد. اختر من دليل التخفيف المقترح أعلاه أو أضف إجراءً مخصصاً.',
      controlMeasure: 'إجراء التحكم',
      assignedTo: 'المسؤول عن التنفيذ',
      dueDate: 'تاريخ الاستحقاق',
      actionStatus: 'الحالة',
      evidencePhoto: 'صورة إثبات التنفيذ',
      uploadEvidence: 'رفع إثبات التنفيذ',
      viewEvidence: 'عرض الإثبات',
      markCompleted: 'تأكيد تطبيق التحكم',
      reopenAction: 'إعادة فتح',
      saveAction: 'حفظ الإجراء',
      auditTitle: 'سجل التقييمات بعد تطبيق التحكم',
      logReEvalBtn: 'التقييم بعد تطبيق التحكم',
      reEvalModalTitle: 'تقييم الخطر بعد تطبيق تدابير التحكم (الخطر المتبقي)',
      stageLabel: 'مرحلة التقييم',
      notesLabel: 'ملاحظات التحقق من التحكم ومبررات الدرجة الجديدة',
      notesPlaceholder: 'وثّق إجراءات التحكم المطبقة ميدانياً وكيف أدت إلى خفض الشدة أو الاحتمالية...',
      newNextReviewDate: 'تاريخ المراجعة الدورية القادم',
      submitReEval: 'حفظ التقييم بعد التحكم',
      evaluatedBy: 'قيّم بواسطة',
      peopleShort: 'الناس',
      propertyShort: 'الممتلكات',
      finalSevShort: 'الشدة النهائية',
      likelihoodShort: 'الاحتمالية',
      closedLockNotice: 'تم إغلاق هذا الخطر. يمكن لمدير النظام فقط إعادة فتحه أو تعديله.',
      teamSectionTitle: 'تقييمات الفريق وحساب المتوسط التلقائي',
      teamSectionSubtitle: 'يمكن لعدة أعضاء إدخال تقييمات مستقلة (بإدخال اسم كل مقيّم) ويتم حساب متوسط الخطر للفريق تلقائياً.',
      teamAvgScoreLabel: 'متوسط درجة الخطر',
      teamEvaluatorsLabel: 'عدد المقيّمين',
      avgPeopleLabel: 'متوسط شدة الناس',
      avgPropertyLabel: 'متوسط شدة الممتلكات',
      avgFinalSevLabel: 'متوسط الشدة النهائية',
      avgLikelihoodLabel: 'متوسط الاحتمالية',
      submitMyRatingBtn: 'أضف تقييم للخطر',
      updateMyRatingBtn: 'إضافة / تعديل تقييم',
      ratingModalTitle: 'إدخال تقييم مستقل للخطر',
      ratingModalSubtitle: 'يُحفظ التقييم محلياً في المتصفح ويُعاد حساب متوسط الفريق فوراً. يمكنك إدخال اسم زميل آخر لإضافة تقييم إضافي.',
      ratingNotesLabel: 'ملاحظات التقييم (اختياري)',
      ratingNotesPlaceholder: 'أضف ملاحظاتك الميدانية أو مبررات اختيارك لدرجة الشدة والاحتمالية...',
      saveRatingBtn: 'حفظ التقييم وحساب المتوسط',
      noTeamRatings: 'لم يتم تسجيل تقييمات فردية بعد. كن أول من يقيّم هذا الخطر.',
      colEvaluator: 'المقيّم',
      colPeople: 'الناس',
      colProperty: 'الممتلكات',
      colFinalSev: 'الشدة النهائية',
      colLikelihood: 'الاحتمالية',
      colScore: 'الدرجة',
      colDate: 'تاريخ التقييم',
      yourRatingBadge: 'أنت',
      ratingSavedToast: 'تم حفظ تقييمك وإعادة حساب متوسط الفريق بنجاح.',
      riskCreatedToast: 'تم حفظ تقييم الخطر بنجاح برمز تسلسلي فريد في قاعدة البيانات.',
      saveErrorBanner: 'تعذر حفظ التعديلات في قاعدة البيانات. يرجى التحقق من الصلاحيات والمحاولة مرة أخرى.',
      loadErrorBanner: 'تعذر تحميل سجلات المخاطر من قاعدة البيانات.',
      riskNotFoundTitle: 'جارٍ تحميل سجل الخطر...',
      howToMitigateTitle: 'كيفية تخفيف هذا الخطر والتحكم فيه (هرم التحكم)',
      howToMitigateSubtitle: 'مرتّبة من الأكثر فعالية (الإزالة) إلى خط الدفاع الأخير (الوقاية الشخصية). اضغط "+ إضافة للخطة" لاعتماد أي إجراء فوراً.',
      showGuideBtn: 'عرض دليل التخفيف',
      hideGuideBtn: 'إخفاء الدليل',
      addToActionPlanBtn: '+ إضافة للخطة',
      addedToPlanTag: 'مضاف للخطة',
      controlTypeLabel: 'نوع التحكم',
      evaluateAfterControlsBtn: 'تقييم الخطر بعد تطبيق التحكم',
      beforeControlsLabel: 'قبل التحكم',
      afterControlsLabel: 'بعد التحكم',
      controlsAppliedLabel: 'إجراءات التحكم المطبقة',
      controlStatusControlled: 'تحت السيطرة (مقبول)',
      controlStatusReduced: 'تم خفض الخطر — استمرار المراقبة',
      controlStatusPendingEval: 'بانتظار التقييم بعد تطبيق التحكم',
      controlStatusUnchanged: 'التحكم غير كافٍ — يلزم تعزيز الإجراءات',
      controlStatusIncreased: 'ارتفع الخطر — يلزم تدخل فوري',
      readyToEvaluateHint: 'تم تطبيق إجراءات تحكم. قم بإجراء تقييم الخطر بعد التحكم للتحقق من انخفاض الدرجة المتبقية.',
      reviewerEvalHint: 'يمكن للمراجعين ومديري النظام تأكيد تطبيق التحكم وتسجيل تقييم الخطر المتبقي الرسمي.',
      appliedControlsInModalTitle: 'إجراءات التحكم المسجلة حالياً لهذا الخطر',
      noCompletedControlsYet: 'لم يُحدَّد أي إجراء كمكتمل بعد — يمكنك تسجيل تقييم متابعة أو تأكيد اكتمال الإجراءات أولاً.',
      beforeVsAfterPreviewTitle: 'مقارنة درجة الخطر: قبل التحكم ← بعد التحكم',
      optionalStatusUpdateLabel: 'تحديث حالة الخطر بعد التقييم',
      keepCurrentStatusOption: 'الإبقاء على الحالة الحالية',
      reEvalSavedToast: 'تم حفظ تقييم الخطر المتبقي بعد تطبيق التحكم بنجاح.',
    },
    admin: {
      title: 'الإعدادات والهوية',
      subtitle: 'تخصيص اسم المؤسسة والشعار المخصص وقائمة الأقسام المعتمدة.',
      tabUsers: 'المستخدمون والاعتمادات',
      tabBranding: 'الهوية والشعار والأقسام',
      pendingBadge: 'بانتظار الموافقة',
      usersTitle: 'أعضاء الفريق واعتماد الحسابات',
      usersSubtitle: 'اعتماد التسجيلات الجديدة أو إلغاء الصلاحية وتعيين الأدوار (مبلّغ، مراجع، مدير).',
      colUser: 'المستخدم',
      colDepartment: 'القسم',
      colRole: 'الدور',
      colApproval: 'حالة الدخول',
      colActions: 'الإجراءات',
      approved: 'معتمد',
      pending: 'بانتظار الموافقة',
      approveBtn: 'اعتماد',
      revokeBtn: 'إيقاف',
      youLabel: 'أنت',
      brandingTitle: 'هوية المؤسسة والشعار المخصص',
      brandingSubtitle: 'يظهر الشعار والاسم في الشريط العلوي وتقارير PDF المطبوعة وأيقونة المتصفح.',
      orgNameEn: 'اسم المؤسسة (بالإنجليزية)',
      orgNameAr: 'اسم المؤسسة (بالعربية)',
      logoSection: 'شعار المؤسسة',
      logoHint: 'PNG أو JPG أو SVG — يتم تحجيمه تلقائياً ليبقى أقل من 200 كيلوبايت.',
      uploadLogo: 'رفع شعار مخصص',
      resetLogo: 'استخدام أيقونة الدرع الافتراضية',
      autoApproveLabel: 'الموافقة التلقائية على المستخدمين الجدد',
      autoApproveHint: 'عند التعطيل (موصى به)، ينتظر المستخدمون الجدد موافقة مدير النظام قبل رؤية أي بيانات.',
      departmentsTitle: 'قائمة الأقسام المعتمدة',
      departmentsHint: 'تظهر هذه الأقسام في نماذج إضافة المخاطر وفلاتر لوحة المتابعة.',
      addDepartmentPlaceholder: 'أدخل اسم قسم جديد...',
      addDepartmentBtn: 'إضافة',
      saveBrandingBtn: 'حفظ إعدادات الهوية',
      savedSuccess: 'تم حفظ وتطبيق إعدادات الهوية بنجاح.',
      backupTitle: 'نسخ احتياطي للبيانات المحلية (JSON)',
      backupHint: 'تُحفظ جميع المخاطر والتقييمات وإجراءات التحكم والهوية في هذا المتصفح. يمكنك تصدير نسخة احتياطية أو استعادتها في أي وقت.',
      exportBackupBtn: 'تصدير نسخة احتياطية (JSON)',
      importBackupBtn: 'استيراد نسخة احتياطية (JSON)',
      backupImportedToast: 'تمت استعادة النسخة الاحتياطية بنجاح.',
      backupImportError: 'ملف النسخة الاحتياطية غير صالح. يرجى اختيار ملف JSON صحيح من HazardWatch.',
    },
    roles: {
      reporter: 'مبلّغ',
      reviewer: 'مراجع',
      admin: 'مدير النظام',
    },
    statuses: {
      open: 'مفتوح',
      in_progress: 'قيد المعالجة',
      monitoring: 'تحت المراقبة',
      closed: 'مغلق',
    },
    categories: {
      Electrical: 'كهربائي',
      Chemical: 'كيميائي',
      Mechanical: 'ميكانيكي',
      Fire: 'حريق',
      Ergonomic: 'بيئة العمل',
      Environmental: 'بيئي',
      Other: 'أخرى',
    },
    stages: {
      initial: 'التقييم الأولي',
      followup: 'مراجعة المتابعة',
      residual: 'التحقق من الخطر المتبقي',
    },
    actionStatuses: {
      pending: 'معلق',
      in_progress: 'قيد التنفيذ',
      completed: 'مكتمل',
    },
    common: {
      loading: 'جارٍ التحميل...',
      cancel: 'إلغاء',
      save: 'حفظ',
      delete: 'حذف',
      close: 'إغلاق',
      risksUnit: 'مخاطر',
      errorOccurred: 'حدث خطأ',
      retry: 'إعادة المحاولة',
    },
  },
};
