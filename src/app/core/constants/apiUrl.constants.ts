export const PORTAL_SERVICE = {
  RESOLVE_SERVICE: `/ResolveAp`,
};

export const LOGIN_API_URL = {
  LOGIN: '/login',
  FORGOTPASSWORD: '/forgotpassword',
  FETCH: '/fetch',
  FSE_AUTO_ASSIGNMENT: '/fseAutoAssignment',
  GET_FLAGS: '/awsS3/getPublicFiles/flags',
  TRACK_USER_LANGUAGE: '/trackUserLanguage',
  NGSP_LOGIN: '/loginCommon'
};

export const REPORT_API_URL = {
  OOW_REPORT: '/ciscoReport',
  OOW_BULK_REPORT: '/ciscoFileList',
  OOW_BULK_REPORT_DOWNLOAD: '/ciscoDownloadFile',
  OOW_BULK_REPORT_DELETE: '/ciscoDeleteFile',
  OOW_BULK_REPORT_GENERATEEXCEL: '/generateCISCOReport',
  BULK_REPORT_FILTERS: '/getReportFilters',
  POSA_REPORT: '/getPosaActivationReport',
  SBOM_REPORT: '/sbomValidationReport',
  CUSTOMER_SURVEY_REPORT:'/reportCustomerServiceExpSurvey',
  CUSTOMER_SURVEY_REPORT_FILTERS:'/csReportFilter',
  APOS_REPORT:'/aposReport',
  NGSP_DETAILS:'/awspJobDetails'
};

export const CISCO_API_URL = {
  CISCO_INBOX: '/ciscoInbox',
  CISCO_CASE_SEARCH: '/ciscoCaseSearch',
  CHECK_CISCO_PARTS: '/checkCiscoParts',
  SAVE_CISCO_TICKETS: '/saveCiscoTicket',
  CISCO_DETAIL_PAGE: '/ciscoDetailPage',
  AGENT_TICKET_ACTION: '/agentTicketAction',
  FILE_UPLOAD: '/ciscoFileUpload',
  FILE_DELETE: '/ciscoFileDelete'
};

export const CATEGORIES = {
	CATEGORIES_REASON: '/getReasons',
}

export const FSE_API_URL = {
  WO_COUNT: '/getfsecount',
  WO_FILTER: '/getFSEFilters',
  WO_PROFILE: '/getFSEProfile',
  WO_DETAILS: '/getWoDetails',
  WO_NOTIFICATIONS: '/getRescheduleNotification',
  WO_FSEASSIGNMENT: '/saveAspAssignment',
  WO_History: '/getPortalHistory',
  JOB_DETAILS: '/getDetails',
  WO_RESCHEDULE_BY_ASP: '/rescheduleByASP',
  WO_PARTS: '/getWorkOrderParts',
  STATUS_LIST: '/getFseFiltersMsd',
  DOWNLOAD_SERVICE_REPORT: '/downloadServiceReport',
  BULK_ATTENDANCE: '/fseAttendanceBulk',
  GET_FSE_ATTENDANCE: '/getfseAttendance',
  MARK_ATTENDANCE: '/fseAttendance',
  TIME_SLOTS: '/getRescheduleTimeSlot',
  UPDATE_WO_TABLE_COLUMNS: '/updateAspFields',
  UPLOAD_ATTACHMENT: '/uploadNotesAttachment',
  GET_WO_COUNT:'/dashboard/getWoCount',
  GET_APOS_VALIDATION:'/aposValidation',
  LIKE_DISLIKE_MSN_ESD: '/updateEsdAndMsn',
};

// Inbox/Details Page
export const INBOX_API_URL = {
  INBOX_CASES:'/inbox',
  INBOX_NEWCASES: '/getNewCaseInbox',
  USER_REGION: '/getUserRegion',
  COUNTRY: '/country',
  INBOX_COMMENTS: '/saveData',
  INBOX_DETAILS:'/detailsPage',
  INBOX_HISTORY: '/history',  
  UPLOAD_FILE:'/upload',
  DELETE_FILE:'/deleteFile',
}

// Inbox/Details Page
export const ISG_API_URL = {
  INBOX_LIST: '/isgInbox',
  ISG_IMPORT: '/isgReportUpload'
}

// RPL Page
export const RPL_API_URL = {
  RPL_REPORTS: '/rplSoSearchPortal',
  RPL_DETAILS: '/rplDetails',
  RPL_CATEGORIES: '/getCategoryDropdownList',
  RPL_SUBMIT_FORM: '/rplSubmitPortal',
  RPL_SUBMIT_ADMIN_COMMENTS: '/rplAdminRevert'
}

// Checkout Confirmation Page
export const CHECKOUT_API_URL = {
  FSE_DETAILS: '/fseDetails',
  FEEDBACK_REASONS: '/feedbackReasons',
  DUPLICATE_ACTION_CHECK: '/duplicateActionCheck',
  SAVE_CUSTOMER_FEEDBACK: '/saveCustomerFeedback'  
}

export const AUDIT_REPORT = {
  AUDIT_DATA : '/fetchCentersAuditReportSummary',
  AUDIT_SUMMARY : '/auditSummaryDetails',
  AUDIT_REPORTS : '/auditSummaryReportDownload'  
}

//Service History
export const SERVICE_API_URL = {
  SERVICE_HISTORY: '/getServicesWeb',
  SERVICE_HISTORY_WO: '/getWoServicesHistoryWeb'
}

//Customer Survey
export const CUSTOMER_SURVEY_API_URL = {
  GET_DETAILS: '/customerServiceExpSurvey',
  SAVE_CUSTOMER_FEEDBACK:'/submitCustomerServiceExpSurvey'
}

//Common URL
export const COMMON_URL = {
  REPORT_ISSUE: '/submitReportSuggestion',
  SUGGEST_FEATURE:'/submitReportSuggestion',
  GET_REPORTED_ISSUES: '/fetchReportBug',
  GET_SUGGESTED_FEATURES: '/fetchSuggestions'
}

export const VENDOR_URL = {
  VENDOR_LIST: '/getVendorsList',
  MASTER_ADMIN_FILTERS: '/getMasterAdminFilters'
}

export const GTAP_URL = {
  ACCEPT_REJECT : '/acceptOrReject',
  GTAP_WO_DETAILS:'/gtapDetails',
  LOGISTICS_LIST: '/get_logistics_list',
  GENERATE_DC: '/generate_dc',
  REMARK_UPDATE: '/gtapStatusUpdate',
  DOWNLOAD_DC: '/downloadDC',
  GTAP_DASHBOARD_COUNT: '/getWoCounts',
  GTAP_REPORT: '/getGTapReport',
  DC_LIST: '/getDcList',
  GTAP_WO_LIST: '/getGTapDetails',
  UPLOAD_COMMON : '/uploadCommon',
  SO_LINE_ID_LIST : '/getSoLineIdList',
  GET_VENDOR_BY_ID : '/admin/subVendor/find',
  CREATE_VENDOR : '/admin/subVendor/create',
  UPDATE_VENDOR : '/admin/subVendor/update'
}

export const MSN_APPROVE_URL = {
  MSN_VALIDATION : "/msnValidation",
  APPROVAL:"/approval",
  UPDATE:"/update",
  APPROVAL_REQUEST:"/approvalRequests",
  FIND_ALL:"/findAll"
}
