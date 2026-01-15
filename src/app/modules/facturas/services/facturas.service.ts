import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Factura } from '../interfaces/factura.interface';
import { Paginacion } from 'src/app/shared/interfaces/paginacion.interface';
import { TableDataPaginada } from 'src/app/shared/interfaces/table-data-paginada.interface';

@Injectable({
    providedIn: 'root'
})
export class FacturasService {
    private apiUrl = `${environment.api}/facturas`;

    constructor(private http: HttpClient) {}

    crearFactura(factura: Factura): Observable<Factura> {
        return this.http.post<Factura>(this.apiUrl, factura);
    }

    getFacturas(): Observable<Factura[]> {
        return this.http.get<Factura[]>(this.apiUrl);
    }

    getFactura(id: number): Observable<Factura> {
        return this.http.get<Factura>(`${this.apiUrl}/${id}`);
    }

    anularFactura(id: number): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/${id}/anular`, {});
    }

    getPaginados(data: Paginacion) {
        return this.http.post<TableDataPaginada<Factura>>(`${this.apiUrl}/paginado`, data);
    }

    // Métodos para obtener facturas filtradas por estado
    getFacturasPagadas(data: Paginacion) {
        return this.http.post<TableDataPaginada<Factura>>(`${this.apiUrl}/pagadas/paginado`, data);
    }

    getFacturasPendientes(data: Paginacion) {
        return this.http.post<TableDataPaginada<Factura>>(`${this.apiUrl}/pendientes/paginado`, data);
    }

    getFacturasAnuladas(data: Paginacion) {
        return this.http.post<TableDataPaginada<Factura>>(`${this.apiUrl}/anuladas/paginado`, data);
    }

    delete(id: number) {
        // Primero eliminamos los detalles de la factura
        return this.http.delete(`${this.apiUrl}/${id}/detalles-factura`).pipe(
            // Luego eliminamos la factura
            switchMap(() => this.http.delete(`${this.apiUrl}/${id}`))
        );
    }

    getFacturasPorCliente(clienteId: number): Observable<Factura[]> {
        return this.http.get<Factura[]>(`${this.apiUrl}/cliente/${clienteId}`);
    }

    pagarFactura(id: number, data: any = {}): Observable<Factura> {
        return this.http.patch<Factura>(`${this.apiUrl}/${id}/pagar`, data);
    }

    registrarPagoFactura(id: number, datosPago?: { dineroRecibido: number, cambio: number }): Observable<Factura> {
        if (datosPago) {
            return this.http.post<Factura>(`${this.apiUrl}/${id}/registrar-pago`, datosPago);
        } else {
            return this.http.post<Factura>(`${this.apiUrl}/${id}/registrar-pago`, {});
        }
    }
}
