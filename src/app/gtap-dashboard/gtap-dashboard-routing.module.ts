import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GtapDashboardComponent } from './gtap-dashboard.component';

const routes: Routes = [
    {
        path: '',
        component: GtapDashboardComponent,
    }
];

@NgModule({
    imports: [
        RouterModule.forChild(routes)
    ],
    exports: [RouterModule]
})
export class GTAPDashboardRoutingModule { }
