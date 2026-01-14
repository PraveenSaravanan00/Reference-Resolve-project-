import { Common } from "../core/constants/messages";

export const MSN_APPROVAL_TABLE = {
  MSN_APPROVAL: [
    { field: 'fseId', header: `${Common.LABEL.FSE_TECHID}`, width: '160px' },
    { field: 'woNumber', header: `${Common.LABEL.WORK_ORDER}`, width: '120px' },
    { field: 'woStatus', header: `${Common.LABEL.WO_STATUS}`, width: '120px' },
    { field: 'machineSerialNumber', header: `MSN#`, width: '120px' },
    { field: 'machineType', header: `${Common.LABEL.MACHINE_TYPE}`, width: '120px' },
    { field: 'model', header: `${Common.LABEL.MODEL}`, width: '120px' },
    { field: 'productLine', header: `${Common.LABEL.PRODUCT_LINE}`, width: '120px' },
    { field: 'mtmNumber', header: `MTM`, width: '120px' },
    { field: 'downloadUrl', header: `${Common.LABEL.ATTACHMENT}`, width: '120px' },
    { field: 'scannedMsn', header: `${Common.LABEL.SCANNED_MSN}`, width: '120px' },
    { field: 'region', header: `${Common.LABEL.REGION}`, width: '120px' },
    { field: 'assignedBy', header: `${Common.LABEL.ASSIGNED_BY}`, width: '120px' },
    { field: 'customerName', header: `${Common.LABEL.CUSTOMER_NAME}`, width: '200px', tooltip: 'customerName' },
    { field: 'customerEmail', header: `${Common.LABEL.CUSTOMER_EMAIL}`, width: '200px', tooltip: 'customerEmail' },
    { field: 'customerContact', header: `${Common.LABEL.CUSTOMER_CONTACT}`, width: '120px' },
    { field: 'assignedFse', header: `${Common.LABEL.ASSIGNED_FSE}`, width: '120px', tooltip: 'assignedFse'  },
    { field: 'woType', header: `${Common.LABEL.WORK_ORDER_TYPE}`, width: '120px' },
    { field: 'machineDescription', header: `${Common.LABEL.MACHINE_DESCRIPTION}`, width: '200px', tooltip: 'machineDescription' },
    { field: 'msnValSubmitComments', header: `${Common.LABEL.MSN_APPROVER_COMMENT}`, width: '180px', tooltip: 'msnValSubmitComments' },
    { field: 'msnValApprover', header: `${Common.LABEL.MSN_STATUS}`, width: '120px' },
  ]
};