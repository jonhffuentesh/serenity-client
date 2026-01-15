import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { take, Subscription } from 'rxjs';
import { ButtonComponent } from 'src/app/shared/components/button/button.component';
import { HeaderTitleComponent } from 'src/app/shared/components/header-title/header-title.component';
import { TableComponent } from 'src/app/shared/components/table/table.component';
import { MenuTablaConfig } from 'src/app/shared/interfaces/menu-tabla-config.interface';
import { Paginacion } from 'src/app/shared/interfaces/paginacion.interface';
import { TableConfig } from 'src/app/shared/interfaces/table-config.interface';
import { Cliente } from '../../interfaces/cliente.interface';
import { ClientesService } from '../../services/clientes.service';
import { config } from './config';
import { PrimeNGModule } from 'src/app/shared/primeng.module';

@Component({
    selector: 'app-clientes-list',
    templateUrl: './clientes-list.component.html',
    styleUrls: ['./clientes-list.component.scss'],
    standalone: true,
    imports: [CommonModule, TableComponent, HeaderTitleComponent, ButtonComponent, RouterModule, PrimeNGModule],
    providers: [DialogService, MessageService, ConfirmationService]
})
export class ClientesListComponent implements OnInit, OnDestroy {
    menu: MenuTablaConfig = [];
    clientes: Cliente[] = [];
    config: TableConfig[] = config;
    totalCount = 0;
    currentPage = 1;
    pageLimit = 10;
    loading = false;
    subscription = new Subscription();

    constructor(
        private clienteService: ClientesService,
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

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }

    configMenu() {
        this.menu = this.clientes.reduce((acc, item) => {
            acc[item.id!] = this.setMenuOptions(item);
            return acc;
        }, {} as any);
    }

    setMenuOptions(item: Cliente) {
        const options: MenuItem[] = [];
        options.push({
            label: 'Ver',
            icon: 'pi pi-eye',
            command: () => {
                this.router.navigate(['ver', item.id], {
                    relativeTo: this.route
                });
            }
        });
        options.push({
            label: 'Editar',
            icon: 'pi pi-pencil',
            command: () => {
                this.router.navigate(['editar', item.id], {
                    relativeTo: this.route
                });
            }
        });

        options.push({
            label: 'Eliminar',
            icon: 'pi pi-trash',
            command: () => {
                this.eliminarCliente(item);
            }
        });
        return options;
    }

    eliminarCliente(item: Cliente) {
        if (!item.id) {
            this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'No se puede eliminar el usuario: ID no válido'
            });
            return;
        }

        this.confirmService.confirm({
            message: `¿Está seguro que desea eliminar el cliente "${item.nombre} ${item.apellido}"? Esta acción no se puede deshacer.`,
            header: 'Confirmar eliminación',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Sí, eliminar',
            rejectLabel: 'No, cancelar',
            accept: () => {
                this.loading = true;
                this.subscription.add(
                    this.clienteService
                        .eliminarCliente(item.id)
                        .pipe(take(1))
                        .subscribe({
                            next: () => {
                                this.messageService.add({
                                    severity: 'success',
                                    summary: 'Éxito',
                                    detail: 'Cliente eliminado correctamente'
                                });
                                this.getDataPaginada({
                                    page: this.currentPage,
                                    limit: this.pageLimit
                                });
                            },
                            error: (error) => {
                                console.error('Error al eliminar el cliente:', error);
                                this.messageService.add({
                                    severity: 'error',
                                    summary: 'Error',
                                    detail: 'No se pudo eliminar el cliente. Por favor, intente nuevamente.'
                                });
                                this.loading = false;
                            }
                        })
                );
            }
        });
    }

    getDataPaginada(data: Paginacion) {
        this.loading = true;
        this.subscription.add(
            this.clienteService
                .getPaginados(data)
                .pipe(take(1))
                .subscribe({
                    next: (res) => {
                        this.clientes = res.rows;
                        this.totalCount = res.count;
                        this.configMenu();
                    },
                    error: (error) => {
                        console.error('Error al obtener los clientes:', error);
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'No se pudieron cargar los clientes'
                        });
                    },
                    complete: () => {
                        this.loading = false;
                    }
                })
        );
    }

    OnPagination($event: Paginacion) {
        this.currentPage = $event.page;
        this.pageLimit = $event.limit;
        this.getDataPaginada($event);
    }

    onGenerarExcel($event: any) {
        throw new Error('Method not implemented.');
    }

    editarCliente(id: number): void {
        this.router.navigate(['/clientes/edit', id]);
    }
}
