import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientesService } from 'src/app/modules/clientes/services/clientes.service';
import { FacturasService } from 'src/app/modules/facturas/services/facturas.service';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { Factura } from '../../interfaces/factura.interface';
import { MessageService } from 'primeng/api';
import { TokenService } from 'src/app/modules/auth/services/token.service';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
    selector: 'app-facturas-modal',
    templateUrl: './facturas-modal.component.html',
    styleUrl: './facturas-modal.component.scss',
    standalone: true,
    imports: [CommonModule, DialogModule, SelectModule, FormsModule, ButtonModule, InputNumberModule, ToastModule],
    providers: [MessageService]
})
export class FacturasModalComponent {
    facturaDialogVisible = false;
    facturaPreview: any = null;
    clientes: any[] = [];
    clienteSeleccionado: number = 0;
    observaciones: string = '';
    dineroRecibido: number = 0;

    // Nuevas propiedades para pagos de facturas existentes
    esPagoFactura: boolean = false;
    facturaId: number = 0;
    clienteFactura: any = null;
    observacionesFactura: string = '';

    @Output() facturaConfirmada = new EventEmitter<void>();

    constructor(
        private clientesService: ClientesService,
        private facturasService: FacturasService,
        private messageService: MessageService,
        private tokenService: TokenService
    ) {}

    onGenerarFacturaPreview(event: { mesa: any; consumos: any[]; tipoOperacion: 'Contado' | 'Credito'; esPagoFactura?: boolean; facturaId?: number; cliente?: any; observaciones?: string }) {
        this.facturaPreview = event;
        this.esPagoFactura = event.esPagoFactura || false;
        this.facturaId = event.facturaId || 0;
        this.clienteFactura = event.cliente || null;
        this.observacionesFactura = event.observaciones || '';
        this.facturaDialogVisible = true;
        this.cargarClientes();
    }

    cargarClientes() {
        this.clientesService.getClientes().subscribe((clientes) => {
            this.clientes = clientes;
            this.clienteSeleccionado = 0;
        });
    }

    // Método para agrupar consumos por producto
    get consumosAgrupados() {
        if (!this.facturaPreview?.consumos) return [];

        const agrupados = new Map();

        this.facturaPreview.consumos.forEach((consumo: any) => {
            const productoId = consumo.producto?.id;
            const productoNombre = consumo.producto?.nombre;
            const precio = consumo.precio;

            if (agrupados.has(productoId)) {
                // Si ya existe, sumar cantidad y subtotal
                const existente = agrupados.get(productoId);
                existente.cantidad += consumo.cantidad;
                existente.subtotal += consumo.subtotal;
            } else {
                // Si no existe, crear nuevo
                agrupados.set(productoId, {
                    producto: consumo.producto,
                    cantidad: consumo.cantidad,
                    precio: precio,
                    subtotal: consumo.subtotal
                });
            }
        });

        return Array.from(agrupados.values());
    }

    get totalFactura() {
        return this.consumosAgrupados.reduce((sum: number, c: any) => sum + c.subtotal, 0);
    }

    get cambio() {
        return this.dineroRecibido - this.totalFactura;
    }

    confirmarFactura() {
        // Validaciones para evitar payload inválido
        if (!this.facturaPreview?.mesa?.id) {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No hay mesa seleccionada.' });
            return;
        }
        if (!this.facturaPreview?.consumos?.length) {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No hay consumos para facturar.' });
            return;
        }

        // Solo validar cliente si NO es pago de factura existente
        if (!this.esPagoFactura && (!this.clienteSeleccionado || this.clienteSeleccionado <= 0)) {
            this.messageService.add({ severity: 'warn', summary: 'Cliente requerido', detail: 'Seleccione un cliente válido.' });
            return;
        }

        if (this.facturaPreview.tipoOperacion !== 'Credito' && (this.dineroRecibido == null || this.dineroRecibido < 0)) {
            this.messageService.add({ severity: 'warn', summary: 'Valor inválido', detail: 'Ingrese el dinero recibido.' });
            return;
        }

        // Validar que el dinero recibido sea mayor o igual al total
        if (this.facturaPreview.tipoOperacion !== 'Credito' && this.dineroRecibido < this.totalFactura) {
            this.messageService.add({
                severity: 'error',
                summary: 'Pago insuficiente',
                detail: 'El dinero recibido es insuficiente para cubrir el total de la factura.'
            });
            return;
        }

        // Si es pago de factura existente
        if (this.esPagoFactura && this.facturaId) {
            this.facturasService
                .registrarPagoFactura(this.facturaId, {
                    dineroRecibido: this.dineroRecibido,
                    cambio: this.cambio
                })
                .subscribe({
                    next: (res) => {
                        this.facturaDialogVisible = false;
                        this.facturaConfirmada.emit();
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Éxito',
                            detail: 'Pago registrado correctamente'
                        });
                    },
                    error: (err) => {
                        console.error('Error al registrar pago:', err);
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'No se pudo registrar el pago. Intenta nuevamente.'
                        });
                    }
                });
            return;
        }

        // Lógica existente para crear factura nueva
        const total = this.totalFactura;
        const consumoMesaIds = this.facturaPreview.consumos.map((c: any) => c.id);
        const auxiliarId = this.tokenService.getAuxiliarId();

        const data = {
            mesaId: this.facturaPreview.mesa.id,
            clienteId: this.clienteSeleccionado,
            auxiliarId: auxiliarId,
            total,
            observaciones: this.observaciones,
            consumoMesaIds,
            fecha: new Date().toISOString(),
            tipoOperacion: this.facturaPreview.tipoOperacion,
            dineroRecibido: this.facturaPreview.tipoOperacion !== 'Credito' ? this.dineroRecibido : null,
            cambio: this.facturaPreview.tipoOperacion !== 'Credito' ? this.cambio : null
        };

        console.log('Enviando factura desde modal:', data);
        this.facturasService.crearFactura(data as any).subscribe({
            next: (res) => {
                this.facturaDialogVisible = false;
                this.facturaConfirmada.emit();
                this.messageService.add({
                    severity: 'success',
                    summary: 'Éxito',
                    detail: 'Factura creada correctamente'
                });
            },
            error: (err) => {
                console.error('Error al crear factura:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'No se pudo crear la factura. Intenta nuevamente o contacta al administrador.'
                });
            }
        });
    }

    openFacturaPreview(event: { mesa: any; consumos: any[] }) {
        this.facturaPreview = event;
        this.facturaDialogVisible = true;
        this.cargarClientes();
    }
}
