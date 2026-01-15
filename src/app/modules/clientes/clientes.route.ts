import { Routes } from '@angular/router';
import { ClientesAddComponent } from './components/clientes-add/clientes-add.component';
import { ClientesListComponent } from './components/clientes-list/clientes-list.component';
import { ClientesViewComponent } from './components/clientes-view/clientes-view.component';

export const clientesRoutes: Routes = [
    { path: '', component: ClientesListComponent },
    { path: 'crear', component: ClientesAddComponent },
    { path: 'editar/:id', component: ClientesAddComponent },
    { path: 'ver/:id', component: ClientesViewComponent }
];
