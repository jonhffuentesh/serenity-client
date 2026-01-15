import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Paginacion } from 'src/app/shared/interfaces/paginacion.interface';
import { TableDataPaginada } from 'src/app/shared/interfaces/table-data-paginada.interface';
import { environment } from 'src/environments/environment';
import { EstadoCivilInterface } from '../interfaces/estado-civil.interface';

@Injectable({
    providedIn: 'root'
})
export class EstadoCivilService {
    api = `${environment.api}/estado-civil`;
    constructor(private http: HttpClient) {}

    getPaginados(data: Paginacion) {
        return this.http.post<TableDataPaginada<EstadoCivilInterface>>(`${this.api}/paginado`, data);
    }

    getAll() {
        return this.http.get<EstadoCivilInterface[]>(`${this.api}`);
    }
}
