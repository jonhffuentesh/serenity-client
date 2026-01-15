import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FacturasService } from '../../services/facturas.service';
import { Factura } from '../../interfaces/factura.interface';
import { Location } from '@angular/common';
import { FacturasModalComponent } from '../facturas-modal/facturas-modal.component';

@Component({
    selector: 'app-facturas-view',
    templateUrl: './facturas-view.component.html',
    styleUrl: './facturas-view.component.scss',
    standalone: true,
    imports: [CommonModule, FacturasModalComponent]
})
export class FacturasViewComponent implements OnInit {
    factura: any = null;
    loading = true;

    @ViewChild('facturaModal') facturaModal!: FacturasModalComponent;

    constructor(
        private route: ActivatedRoute,
        private facturasService: FacturasService,
        private location: Location
    ) {}

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.facturasService.getFactura(+id).subscribe({
                next: (factura) => {
                    this.factura = factura;
                    this.loading = false;
                },
                error: () => {
                    this.loading = false;
                }
            });
        }
    }
    goBack(): void {
        this.location.back();
    }

    registrarPago() {
        if (!this.factura?.id) return;

        // Abrir modal para pago con efectivo
        const dataPago = {
            mesa: this.factura.mesa,
            consumos: this.factura.detalles || [],
            tipoOperacion: 'Contado' as const,
            esPagoFactura: true,
            facturaId: this.factura.id,
            cliente: this.factura.cliente,
            observaciones: this.factura.observaciones
        };

        this.facturaModal.onGenerarFacturaPreview(dataPago);
    }

    onFacturaConfirmada() {
        // Recargar la factura después del pago
        if (this.factura?.id) {
            this.facturasService.getFactura(this.factura.id).subscribe({
                next: (factura) => {
                    this.factura = factura;
                }
            });
        }
    }

    get detallesAgrupados() {
        if (!this.factura?.detalles) return [];
        const agrupados = new Map();
        this.factura.detalles.forEach((item: any) => {
            const productoId = item.producto?.id;
            if (agrupados.has(productoId)) {
                const existente = agrupados.get(productoId);
                existente.cantidad += item.cantidad;
                existente.subtotal += item.precio * item.cantidad;
            } else {
                agrupados.set(productoId, {
                    producto: item.producto,
                    cantidad: item.cantidad,
                    precio: item.precio,
                    subtotal: item.precio * item.cantidad
                });
            }
        });
        return Array.from(agrupados.values());
    }
}
