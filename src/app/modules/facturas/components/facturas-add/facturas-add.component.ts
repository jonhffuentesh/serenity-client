import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { PrimeNGModule } from 'src/app/shared/primeng.module';
import { MessageService } from 'primeng/api';
import { Cliente } from '../../../clientes/interfaces/cliente.interface';
import { FacturasService } from '../../services/facturas.service';
import { ClientesService } from '../../../clientes/services/clientes.service';
import { Factura } from '../../interfaces/factura.interface';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-facturas-add',
    templateUrl: './facturas-add.component.html',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, PrimeNGModule],
    providers: [MessageService]
})
export class FacturasAddComponent implements OnInit {
    clientes: Cliente[] = [];
    categorias: { id: number; nombre: string }[] = [];
    searchTerm: string = '';
    selectedCategory: { id: number; nombre: string } | null = null;
    quantities: { [productoId: number]: number } = {};
    assetsUrl = environment.assetsUrl;

    factura: Partial<Factura> & { productos: any[] } = {
        mesaId: 0,
        clienteId: 0,
        auxiliarId: 0,
        fecha: new Date(),
        total: 0,
        observaciones: '',
        productos: []
    };

    get totalFactura(): number {
        return this.factura.total || 0;
    }

    constructor(
        private facturasService: FacturasService,
        private clientesService: ClientesService,
        private messageService: MessageService,
        private router: Router,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit() {
        this.clientesService.getClientes().subscribe({
            next: (clientes) => {
                this.clientes = clientes;
                this.factura.clienteId = null;
            },
            error: (error) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'No se pudieron cargar los clientes'
                });
            }
        });
    }
}
