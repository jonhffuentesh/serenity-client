import { Routes } from '@angular/router';
import { FacturasModalComponent } from './components/facturas-modal/facturas-modal.component';
import { FacturasListComponent } from './components/facturas-list/facturas-list.component';
import { FacturasViewComponent } from './components/facturas-view/facturas-view.component';
import { FacturasAddComponent } from './components/facturas-add/facturas-add.component';

export const facturasRoutes: Routes = [
    { path: '', component: FacturasListComponent },
    { path: 'crear', component: FacturasAddComponent },
    { path: 'modal', component: FacturasModalComponent },
    { path: 'ver/:id', component: FacturasViewComponent }
];
