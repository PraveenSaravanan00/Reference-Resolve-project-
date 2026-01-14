import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AposValidationComponent } from './apos-validation.component';
import { AposValidationRoutingModule } from './apos-validation-routing.module';
import { FormsModule } from '@angular/forms';
import { LoaderModule } from '../shared/component/loader/loader.module';

@NgModule({
  declarations: [
    AposValidationComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    LoaderModule,
    AposValidationRoutingModule
  ],
  exports: [AposValidationComponent]
})
export class AposValidationModule { }
