import { TableConfig } from 'src/app/shared/interfaces/table-config.interface';

export const config: TableConfig[] = [
    {
        field: 'id',
        header: 'ID',
        type: 'text',
        textAlign: 'center',
        sortable: true,
    },
    {
        field: 'nombre',
        header: 'Nombres',
        type: 'text',
        textAlign: 'center',
        sortable: true,
    },
    {
        field: 'apellido',
        header: 'Apellidos',
        type: 'text',
        textAlign: 'center',
        sortable: true,
    },
    {
        field: 'tipoIdentificacion.nombre',
        header: 'Tipo de Identificación',
        type: 'text',
        textAlign: 'center',
        sortable: true,
    },
    {
        field: 'identificacion',
        header: 'Identificación',
        type: 'text',
        textAlign: 'center',
        sortable: true,
    },
    {
        field: 'telefono',
        header: 'Teléfono',
        type: 'text',
        textAlign: 'center',
        sortable: true,
    },
];