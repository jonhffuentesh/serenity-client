import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ButtonModule } from 'primeng/button';
import { take } from 'rxjs';
import { ButtonComponent } from 'src/app/shared/components/button/button.component';
import { HeaderTitleComponent } from 'src/app/shared/components/header-title/header-title.component';
import { TableComponent } from 'src/app/shared/components/table/table.component';
import { MenuTablaConfig } from 'src/app/shared/interfaces/menu-tabla-config.interface';
import { Paginacion } from 'src/app/shared/interfaces/paginacion.interface';
import { TableConfig } from 'src/app/shared/interfaces/table-config.interface';
import { Factura } from '../../interfaces/factura.interface';
import { FacturasService } from '../../services/facturas.service';
import { config } from './config';

@Component({
    selector: 'app-facturas-list',
    templateUrl: './facturas-list.component.html',
    styleUrls: ['./facturas-list.component.scss'],
    standalone: true,
    imports: [CommonModule, TableComponent, HeaderTitleComponent, ButtonComponent, RouterModule, ToastModule, ConfirmDialogModule, ButtonModule],
    providers: [DialogService, MessageService, ConfirmationService]
})
export class FacturasListComponent implements OnInit {
    menu: MenuTablaConfig = [];
    facturas: Factura[] = [];
    config: TableConfig[] = config;
    totalCount = 0;
    currentPage = 1;
    pageLimit = 10;
    loading = false;
    menuOptionsGroup: MenuItem[] = [];
    filtroEstado: string = 'todas';
    facturasOriginales: Factura[] = [];

    @Input() paginacion: Paginacion[] = [];

    constructor(
        private facturasService: FacturasService,
        public router: Router,
        private route: ActivatedRoute,
        private confirmService: ConfirmationService,
        private messageService: MessageService
    ) {}
    ngOnInit() {
        this.getDataPaginada({
            page: this.currentPage,
            limit: this.pageLimit
        });
    }

    private calcularCantidadProductos(factura: Factura): number {
        return factura.detalles?.length || 0;
    }

    private procesarFactura(factura: Factura): Factura {
        return {
            ...factura,
            cantidadProductos: this.calcularCantidadProductos(factura)
        };
    }

    configMenu() {
        this.menu = this.facturas.reduce((acc, item) => {
            acc[item.id] = this.setMenuOptions(item);
            return acc;
        }, {} as any);
    }

    setMenuOptions(item: Factura) {
        const options: MenuItem[] = [];
        options.push({
            label: 'Ver',
            icon: 'pi pi-exclamation-circle',
            command: () => {
                this.router.navigate(['ver', item.id], {
                    relativeTo: this.route
                });
            }
        });
        // options.push({
        //     label: 'Editar',
        //     icon: 'pi pi-pencil',
        //     command: () => {
        //         this.router.navigate(['edit', item.id], {
        //             relativeTo: this.route
        //         });
        //     }
        // });
        // options.push({ ... Anular ... });
        return options;
    }

    // anularFactura(item: Factura) {
    //     if (!item.id) {
    //         this.messageService.add({
    //             severity: 'error',
    //             summary: 'Error',
    //             detail: 'No se puede anular la factura: ID no válido'
    //         });
    //         return;
    //     }

    //     this.confirmService.confirm({
    //         message: `¿Está seguro que desea anular la factura "${item.serial || item.id}"? Esta acción no se puede deshacer.`,
    //         header: 'Confirmar anulación',
    //         icon: 'pi pi-exclamation-triangle',
    //         acceptLabel: 'Sí, anular',
    //         rejectLabel: 'No, cancelar',
    //         accept: () => {
    //             this.loading = true;
    //             this.facturasService
    //                 .anularFactura(item.id)
    //                 .pipe(take(1))
    //                 .subscribe({
    //                     next: () => {
    //                         this.messageService.add({
    //                             severity: 'success',
    //                             summary: 'Éxito',
    //                             detail: 'Factura anulada correctamente'
    //                         });
    //                         this.getDataPaginada({
    //                             page: this.currentPage,
    //                             limit: this.pageLimit
    //                         });
    //                     },
    //                     error: (error) => {
    //                         console.error('Error al anular la factura:', error);
    //                         this.messageService.add({
    //                             severity: 'error',
    //                             summary: 'Error',
    //                             detail: 'No se pudo anular la factura. Por favor, intente nuevamente.'
    //                         });
    //                         this.loading = false;
    //                     }
    //                 });
    //         }
    //     });
    // }

    // Métodos para filtrar por estado
    filtrarPorEstado(estado: string) {
        this.filtroEstado = estado;
        
        const dataPaginacion = {
            page: this.currentPage,
            limit: this.pageLimit
        };

        switch (estado) {
            case 'todas':
                this.getDataPaginada(dataPaginacion);
                break;
            case 'Pagada':
                this.getFacturasPagadas(dataPaginacion);
                break;
            case 'Pendiente':
                this.getFacturasPendientes(dataPaginacion);
                break;
            case 'Anulada':
                this.getFacturasAnuladas(dataPaginacion);
                break;
            default:
                this.getDataPaginada(dataPaginacion);
        }
    }

    limpiarFiltros() {
        this.filtroEstado = 'todas';
        this.getDataPaginada({
            page: this.currentPage,
            limit: this.pageLimit
        });
    }

    // Métodos específicos para cada estado
    private getFacturasPagadas(data: Paginacion) {
        this.loading = true;
        this.facturasService
            .getFacturasPagadas(data)
            .pipe(take(1))
            .subscribe({
                next: (res) => {
                    const { rows, count } = res;
                    this.totalCount = count;
                    this.facturasOriginales = rows.map((factura) => this.procesarFactura(factura));
                    this.facturas = [...this.facturasOriginales];
                    this.configMenu();
                },
                error: (error) => {
                    console.error('Error al obtener facturas pagadas:', error);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'No se pudieron cargar las facturas pagadas'
                    });
                },
                complete: () => {
                    this.loading = false;
                }
            });
    }

    private getFacturasPendientes(data: Paginacion) {
        this.loading = true;
        this.facturasService
            .getFacturasPendientes(data)
            .pipe(take(1))
            .subscribe({
                next: (res) => {
                    const { rows, count } = res;
                    this.totalCount = count;
                    this.facturasOriginales = rows.map((factura) => this.procesarFactura(factura));
                    this.facturas = [...this.facturasOriginales];
                    this.configMenu();
                },
                error: (error) => {
                    console.error('Error al obtener facturas pendientes:', error);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'No se pudieron cargar las facturas pendientes'
                    });
                },
                complete: () => {
                    this.loading = false;
                }
            });
    }

    private getFacturasAnuladas(data: Paginacion) {
        this.loading = true;
        this.facturasService
            .getFacturasAnuladas(data)
            .pipe(take(1))
            .subscribe({
                next: (res) => {
                    const { rows, count } = res;
                    this.totalCount = count;
                    this.facturasOriginales = rows.map((factura) => this.procesarFactura(factura));
                    this.facturas = [...this.facturasOriginales];
                    this.configMenu();
                },
                error: (error) => {
                    console.error('Error al obtener facturas anuladas:', error);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'No se pudieron cargar las facturas anuladas'
                    });
                },
                complete: () => {
                    this.loading = false;
                }
            });
    }

    getDataPaginada(data: Paginacion) {
        this.loading = true;
        this.facturasService
            .getPaginados(data)
            .pipe(take(1))
            .subscribe({
                next: (res) => {
                    const { rows, count } = res;
                    this.totalCount = count;
                    this.facturas = rows.map((factura) => this.procesarFactura(factura));
                    this.configMenu();
                },
                error: (error) => {
                    console.error('Error al obtener las facturas:', error);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'No se pudieron cargar las facturas'
                    });
                },
                complete: () => {
                    this.loading = false;
                }
            });
    }

    OnPagination($event: Paginacion) {
        this.currentPage = $event.page;
        this.pageLimit = $event.limit;
        this.getDataPaginada($event);
    }



    onGenerarExcel($event: any) {
        throw new Error('Method not implemented.');
    }
}
