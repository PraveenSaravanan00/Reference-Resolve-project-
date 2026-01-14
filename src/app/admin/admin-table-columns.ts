import { Common } from "src/app/core/constants/messages";

export const VENDOR_TABLE = {
    Vendor: [
        
        { field: 'vendorName', header: `${Common.LABEL.VENDOR}`, width: '120px' },
        { field: 'VendorID', header: `${Common.LABEL.SUB_VENDOR}`, width: '120px' },
        { field: 'vendorEmail', header: `${Common.LABEL.EMAIL}`, width: '120px' },
        { field: 'vendorPhone', header: `${Common.LABEL.CONTACT}`, width: '120px' },
        { field: 'moduleName', header: `${Common.LABEL.MODULE}`, width: '120px' },
        { field: 'subModuleName', header: `${Common.LABEL.SUB_MODULE}`, width: '120px' },
        { field: 'vendorFlowType', header: `${Common.LABEL.FLOW_TYPE}`, width: '120px' },
        { field: 'vendorRegion', header: `${Common.LABEL.REGION}`, width: '100px' },
        { field: 'vendorCountryId', header: `${Common.LABEL.COUNTRY}`, width: '100px' },
        { field: 'vendorCity', header: `${Common.LABEL.CITY}`, width: '120px'},
        { field: 'vendorAddress', header: `${Common.LABEL.LOCATION}`, width: '120px' },
        { field: 'vendorStatus', header: `${Common.LABEL.STATUS}`, width: '120px' },
      ],
  };