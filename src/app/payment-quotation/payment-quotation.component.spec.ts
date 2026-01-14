import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentQuotationComponent } from './payment-quotation.component';

describe('PaymentQuotationComponent', () => {
  let component: PaymentQuotationComponent;
  let fixture: ComponentFixture<PaymentQuotationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PaymentQuotationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PaymentQuotationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
