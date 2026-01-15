import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cliente } from '../interfaces/cliente.interface';
import { environment } from '../../../../environments/environment';
import { Paginacion } from 'src/app/shared/interfaces/paginacion.interface';
import { TableDataPaginada } from 'src/app/shared/interfaces/table-data-paginada.interface';

@Injectable({
  providedIn: 'root'
})
export class ClientesService {
  private apiUrl = `${environment.api}/clientes`;

  constructor(private http: HttpClient) {}

  // ===== MÉTODOS CRUD =====

  getClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(this.apiUrl);
  }

  getPaginados(data: Paginacion): Observable<TableDataPaginada<Cliente>> {
    return this.http.post<TableDataPaginada<Cliente>>(`${this.apiUrl}/paginado`, data);
  }

  getCliente(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.apiUrl}/${id}`);
  }

  crearCliente(cliente: Cliente): Observable<Cliente> {
    return this.http.post<Cliente>(this.apiUrl, cliente);
  }

  actualizarCliente(id: number, cliente: Cliente): Observable<Cliente> {
    return this.http.patch<Cliente>(`${this.apiUrl}/${id}`, cliente);
  }

  eliminarCliente(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
