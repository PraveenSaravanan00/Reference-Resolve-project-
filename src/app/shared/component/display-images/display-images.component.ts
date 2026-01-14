import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild,TemplateRef } from '@angular/core';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { LayoutService } from 'src/app/layout/layout.service';

@Component({
  selector: 'app-display-images',
  templateUrl: './display-images.component.html',
  styleUrls: ['./display-images.component.scss']
})
export class DisplayImagesComponent implements OnInit {
  @Input() region: any;
  @Input() imageURL: any;
  @Input() caseData: any;
  @Input() inboxDetails = true;
  @Input() doaInfo = false;
  @Output() imageDetails = new EventEmitter();
  @ViewChild('img') 'img': ElementRef;
  @ViewChild('container') 'container': ElementRef;
  @ViewChild('ticketDetails') 'ticketDetails': TemplateRef<any>;

  imagePopupFlag: boolean = false;
  activeIndex: number = 0;
  responsiveOptions: any[] = [
    {
      breakpoint: '1024px',
      numVisible: 5
    },
    {
      breakpoint: '768px',
      numVisible: 3
    },
    {
      breakpoint: '560px',
      numVisible: 1
    }
  ];
  
  modalFlag: boolean = false;
  isZoomed: boolean = false;
  scale = 100;
  top = 0;
  left = 0;
  pos = { top: 0, left: 0, x: 0, y: 0 };

  detailsDescription = [
    { id: 'engineerComments', label: 'Problem Description', value: '' },
    { id: 'serviceDeliveryType', label: 'Service Delivery Type', value: '' },
    { id: 'lscCode', label: 'LSC Code', value: '' },
    { id: 'newBarcode', label: 'Defective Part Serial', value: '' },
    /*{ id: 'approverComments', label: 'Approver Comments', value: '' },
    { id: 'approverActionDateTime', label: 'Date', value: '' }*/
  ];
  closeResult = '';

  @HostListener('document:keydown.escape', ['$event'])
  onKeydownHandler(event: KeyboardEvent) {
    if (this.modalFlag) {
      this.showModalDialog(!this.modalFlag)
    }
  }

  @HostListener("click", ["$event"])
  onClick(event: { target: { classList: { contains: (arg0: string) => any; value: string | string[]; }; }; }) {
    const icons = ["p-galleria-close", "p-galleria-close-icon"];  
    if (event.target.classList.contains('p-galleria-item-next-icon')) {
      this.scale = 100;
    }
    else if (icons.some(term => event.target.classList.value.includes(term))) {
      this.showModalDialog(false);
    }    
  }
  
  constructor(
    private modalService: NgbModal,
    private layoutService: LayoutService,
    private translateService: TranslateService

  ) { }

  ngOnInit(): void {
    this.detailsDescription.forEach((data, index) => {
	  if(this.region && data['id'] === 'engineerComments') this.detailsDescription[index].label = this.translateService.instant('Invalid Barcode Reason');
      if(this.caseData?.hasOwnProperty(data.id)){
        this.detailsDescription[index].value = this.caseData[this.detailsDescription[index]['id']] ?
        this.caseData[this.detailsDescription[index]['id']] : 'NA'
      }
    })
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
   let language = localStorage.getItem('selectedLanguage') || 'en';
   this.translateService.use(language);
  }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }

  imageClick(index: number) {
    this.activeIndex = index;
    this.imagePopupFlag = true;
  }

  zoomOut() {
    this.scale < 100 ? '' : this.scale -= 10 ; 
  }

  zoomIn() {
    this.scale <= 200 ? this.scale += 10 : ''; 
  }

  showModalDialog(value: boolean) {
    if (this.inboxDetails) {
      this.modalFlag = value;
      this.caseData['eventFlag'] = value;
      // this.imageDetails.emit(this.caseData);
      this.displayDetails();
    }
  }

  onMouseDown(e: { clientX: any; clientY: any; }) {
    this.pos = {
      left: this.container.nativeElement.scrollLeft,
      top: this.container.nativeElement.scrollTop,
      x: e.clientX,
      y: e.clientY,
    };
  }

  mouseMoveHandler(e: { clientX: number; clientY: number; }) {
    const dx = (e.clientX - this.pos.x) * 2;
    const dy = (e.clientY - this.pos.y) * 3;
    this.container.nativeElement.scrollTop = this.pos.top - dy;
    this.container.nativeElement.scrollLeft = this.pos.left - dx;
  }

  onLeave() {
    this.container.nativeElement.style.overflow = 'hidden';
    this.img.nativeElement.style.transform = 'scale(1)';
    this.img.nativeElement.style.cursor = 'zoom-in';
  }

  displayDetails(){
    if(this.caseData.eventFlag == true){
      this.modalService.open(this.ticketDetails, {
        ariaLabelledBy: 'modal-basic-title',
        windowClass: 'modalPopUpRight1',
        size: 'md',
        scrollable: true
      }).result.then((result) => {
        this.closeResult = `${this.translateService.instant('Closed with')}: ${result}`;
      }, (reason) => {
        this.closeResult = `${this.translateService.instant('Dismissed')} ${this.getDismissReason(reason)}`;
      });
    } else {
      this.modalService.dismissAll(this.getTranslation('Cross click'));
    }
  }

  getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return this.translateService.instant('by pressing ESC');
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return this.translateService.instant('by clicking on a backdrop');
    } else {
      return `with: ${reason}`;
    }
  }
}
