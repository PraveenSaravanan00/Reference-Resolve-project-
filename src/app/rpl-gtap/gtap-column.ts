import { Common } from "../core/constants/messages";

export const GTAP_TABLE = {
    FAW_ACK: [
        
        { field: 'caseId', header: `${Common.LABEL.CASE}#`, width: '120px' },
        { field: 'soNumber', header: `${Common.LABEL.WO}#`, width: '120px' },
        { field: 'machineType', header: 'Machine Type', width: '120px' },
        { field: 'country', header: `${Common.LABEL.COUNTRY}`, width: '100px' },
        { field: 'city', header: `${Common.LABEL.CITY}`, width: '120px', tooltip: 'city' },
        { field: 'partNumber', header: 'Part Number', width: '140px'},
        { field: 'partDeliveredDateAndTime', header: `${Common.LABEL.PART_DELIVERED_DATE}`, width: '180px' },  
        { field: 'partStatus', header: `${Common.LABEL.PART_STATUS}`, width: '120px' },    
        { field: 'updatedOn', header: `${Common.LABEL.UPDATED_ON}`, width: '180px' },
      ],
      PENDING: [
        
        { field: 'caseId', header: `${Common.LABEL.CASE}#`, width: '120px' },
        { field: 'soNumber', header: `${Common.LABEL.WO}#`, width: '120px' },
        { field: 'machineType', header: 'Machine Type', width: '120px' },
        { field: 'country', header: `${Common.LABEL.COUNTRY}`, width: '100px' },
        { field: 'soLineId', header: `${Common.LABEL.SO_LINE_ID}`, width: '100px' },
        { field: 'city', header: `${Common.LABEL.CITY}`, width: '120px', tooltip: 'city' },
        { field: 'partNumber', header: 'Part Number', width: '140px'},
        { field: 'partDeliveredDateAndTime', header: `${Common.LABEL.PART_DELIVERED_DATE}`, width: '180px' },  
        { field: 'partStatus', header: `${Common.LABEL.PART_STATUS}`, width: '120px' },    
        { field: 'updatedOn', header: `${Common.LABEL.UPDATED_ON}`, width: '180px' },
      ],
      READY_RETURN: [
        
        { field: 'caseId', header: `${Common.LABEL.CASE}#`, width: '120px' },
        { field: 'soNumber', header: `${Common.LABEL.WO}#`, width: '120px' },
        { field: 'machineType', header: 'Machine Type', width: '120px' },
        { field: 'country', header: `${Common.LABEL.COUNTRY}`, width: '100px' },
        { field: 'city', header: `${Common.LABEL.CITY}`, width: '120px', tooltip: 'city' },
        { field: 'soLineId', header: `${Common.LABEL.SO_LINE_ID}`, width: '100px' },
        { field: 'partNumber', header: 'Part Number', width: '140px'},
        { field: 'partDeliveredDateAndTime', header: `${Common.LABEL.PART_DELIVERED_DATE}`, width: '180px' },  
        { field: 'partStatus', header: `${Common.LABEL.PART_STATUS}`, width: '120px' },    
        { field: 'remark', header: `${Common.LABEL.REMARK}`, width: '180px' }, 
        { field: 'remarkOthers', header: `${Common.LABEL.REMARK_OTHER}`, width: '180px' },    
        { field: 'updatedOn', header: `${Common.LABEL.UPDATED_ON}`, width: '180px' },
      ],

      REPORT: [
        { field: 'status', header: `Status`, width: '180px', tooltip: 'status' },  
        { field: 'region', header: `Region`, width: '120px'},
        { field: 'country', header: `${Common.LABEL.COUNTRY}`, width: '100px' },
        { field: 'orderType', header: `Order Type`, width: '180px', tooltip: 'orderType' }, 
        { field: 'soLineId', header: `SOID`, width: '120px' },
        { field: 'soNumber', header: `${Common.LABEL.WO}#`, width: '120px' },
        { field: 'lineOrder', header: `Line Item`, width: '120px' },
        { field: 'labourStatus', header: `${Common.LABEL.LABOR_STATUS}`, width: '180px' },
        { field: 'labourStatusFixedDateTime', header: `Labor Fix Date/time`, width: '180px' },
        { field: 'partNumber', header: 'Part Number', width: '140px'},
        { field: 'commodityCode', header: 'Commodity Code', width: '140px'},
        { field: 'partDesc', header: `Part Description`, width: '180px', tooltip: 'partDesc' }, 
        { field: 'partDeliveredDateAndTime', header: `${Common.LABEL.PART_DELIVERED_DATE}`, width: '180px' },  
        { field: 'returnIndicator', header: `Return Flag`, width: '100px' },
        { field: 'primaryVendorName', header: `Primary Vendor`, width: '180px', tooltip: 'primaryVendorName' },
        { field: 'serviceType', header: `Service Type`, width: '120px' },
        { field: 'shippedBarcode', header: `Ship part barcode`, width: '180px', tooltip: 'shippedBarcode' },
        { field: 'partNumber', header: `Return Part No`, width: '180px', tooltip: 'partNumber' },
        { field: 'returnBarcode', header: `Return part barcode`, width: '180px', tooltip: 'returnBarcode' },
        { field: 'serialNumber', header: `MTM SN`, width: '120px' },
        { field: 'serviceProviderId', header: `Service Provider ID`, width: '120px' },
        { field: 'serviceProviderName', header: `Service Provider Name`, width: '180px', tooltip: 'serviceProviderName'  },
        { field: 'city', header: `${Common.LABEL.CITY}`, width: '120px', tooltip: 'city' },
        { field: 'partReturnDateAndTime', header: `Part Return Date`, width: '180px' },  
        { field: 'agingDays', header: `Aging days`, width: '100px' },
      ],

      GENERATED_DC: [
        { field: 'dcNo', header: `${Common.LABEL.DC_NO}`, width: '120px' },
        { field: 'awpNo', header: `${Common.LABEL.AWB_NO}`, width: '120px' },
        { field: 'status', header: `Status`, width: '180px' },      
        { field: 'dcGeneratedDate', header: `${Common.LABEL.DC_DATE}`, width: '180px' },
      ]
  };