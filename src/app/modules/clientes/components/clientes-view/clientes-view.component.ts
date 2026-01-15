import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ClientesService } from '../../services/clientes.service';
import { FacturasService } from 'src/app/modules/facturas/services/facturas.service';
import { Cliente } from '../../interfaces/cliente.interface';
import { Factura } from 'src/app/modules/facturas/interfaces/factura.interface';
import { TableConfig } from 'src/app/shared/interfaces/table-config.interface';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-clientes-view',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './clientes-view.component.html',
    styleUrl: './clientes-view.component.scss'
})
export class ClientesViewComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private clientesService = inject(ClientesService);
    private facturasService = inject(FacturasService);

    cliente: Cliente | null = null;
    facturasPagadas: Factura[] = [];
    facturasPendientes: Factura[] = [];
    loading = true;
    resumen = {
        pagadas: { cantidad: 0, total: 0 },
        pendientes: { cantidad: 0, total: 0 },
        totalFacturas: 0
    };

    // Configuración de columnas para la tabla
    tableConfig: TableConfig[] = [
        { field: 'serial', header: 'N° Factura', type: 'text' },
        { field: 'total', header: 'Valor a Pagar', type: 'numeric', pipe: 'currency' },
        { field: 'fecha', header: 'Fecha', type: 'date', pipe: 'date' },
        { field: 'creador.nombre', header: 'Generada por', type: 'text' }
    ];

    ngOnInit(): void {
        const idParam = this.route.snapshot.paramMap.get('id');
        const id = Number(idParam);
        console.log('ID obtenido de la ruta:', idParam, '->', id);
        if (!isNaN(id) && idParam !== null) {
            this.loadCliente(id);
            this.loadFacturas(id);
        } else {
            console.error('ID inválido:', idParam);
            this.loading = false;
        }
    }

    private loadCliente(id: number) {
        console.log('Cargando cliente con ID:', id);
        this.clientesService.getCliente(id).subscribe({
            next: (cliente) => {
                console.log('Cliente cargado:', cliente);
                this.cliente = cliente;
            },
            error: (error) => {
                console.error('Error cargando cliente:', error);
                this.cliente = null;
            }
        });
    }

    private loadFacturas(clienteId: number) {
        console.log('Cargando facturas para cliente:', clienteId);
        this.loading = true;
        this.facturasService.getFacturasPorCliente(clienteId).subscribe({
            next: (facturas) => {
                console.log('Facturas cargadas:', facturas);
                this.facturasPagadas = facturas.filter((f) => f.estado && ['pagada', 'activa'].includes(f.estado.toLowerCase()));
                this.facturasPendientes = facturas.filter((f) => f.estado && f.estado.toLowerCase() === 'pendiente');
                // Calcular resumen
                this.resumen.pagadas.cantidad = this.facturasPagadas.length;
                this.resumen.pagadas.total = this.facturasPagadas.reduce((sum, f) => sum + (f.total || 0), 0);
                this.resumen.pendientes.cantidad = this.facturasPendientes.length;
                this.resumen.pendientes.total = this.facturasPendientes.reduce((sum, f) => sum + (f.total || 0), 0);
                this.resumen.totalFacturas = facturas.length;
                this.loading = false;
            },
            error: (error) => {
                console.error('Error cargando facturas:', error);
                this.facturasPagadas = [];
                this.facturasPendientes = [];
                this.resumen = {
                    pagadas: { cantidad: 0, total: 0 },
                    pendientes: { cantidad: 0, total: 0 },
                    totalFacturas: 0
                };
                this.loading = false;
            }
        });
    }

    goBack() {
        window.history.back();
    }
}
