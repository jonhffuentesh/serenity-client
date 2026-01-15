import { TipoIdentificacionInterface } from 'src/app/modules/tipo-identificacion/interfaces/tipo-identificacion.interface';

export interface Cliente {
    id?: number;
    nombre: string;
    apellido: string;
    tipoIdentificacionId: number;
    tipoGeneroId: number;
    identificacion: string;
    telefono: string;
    fechaNacimiento: Date | string;
    observaciones?: string;
    tipoIdentificacion?: TipoIdentificacionInterface;
    estadoCivilId: number;
}
