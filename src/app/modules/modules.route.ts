import { Routes } from '@angular/router';
import { reportesRoutes } from './reportes/reportes.route';
import { usuariosRoutes } from './usuarios/usuarios.route';
import { clientesRoutes } from './clientes/clientes.route';
import { categoriasRoutes } from './categorias/categorias.route';
import { dashboardRoutes } from './dashboard/dashboard.route';
import { facturasRoutes } from './facturas/facturas.route';

export default [
    { path: '', children: dashboardRoutes },
    { path: 'reportes', children: reportesRoutes },
    { path: 'usuarios', children: usuariosRoutes },
    { path: 'clientes', children: clientesRoutes },
    { path: 'categorias', children: categoriasRoutes },
    { path: 'dashboard', children: dashboardRoutes },
    { path: 'facturas', children: facturasRoutes }
] as Routes;
