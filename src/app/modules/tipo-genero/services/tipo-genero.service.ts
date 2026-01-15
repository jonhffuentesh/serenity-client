import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Paginacion } from 'src/app/shared/interfaces/paginacion.interface';
import { TableDataPaginada } from 'src/app/shared/interfaces/table-data-paginada.interface';
import { environment } from 'src/environments/environment';
import { TipoGeneroInterface } from '../interfaces/tipo-genero.interface';

@Injectable({
    providedIn: 'root'
})
export class TipoGeneroService {
    api = `${environment.api}/tipo-genero`;
    constructor(private http: HttpClient) {}

    getPaginados(data: Paginacion) {
        return this.http.post<TableDataPaginada<TipoGeneroInterface>>(`${this.api}/paginado`, data);
    }

    getAll() {
        return this.http.get<TipoGeneroInterface[]>(`${this.api}`);
    }
}
