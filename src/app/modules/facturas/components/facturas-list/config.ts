import { TableConfig } from 'src/app/shared/interfaces/table-config.interface';

export const config: TableConfig[] = [
    {
        field: 'serial',
        header: 'Código',
        type: 'text',
        textAlign: 'center',
        sortable: true
    },
    {
        field: 'mesa.nombre',
        header: 'Mesa',
        type: 'text',
        textAlign: 'center',
        sortable: true
    },
    {
        field: 'cliente.nombre',
        header: 'Cliente',
        type: 'text',
        textAlign: 'center',
        sortable: true
    },
    {
        field: 'cantidadProductos',
        header: 'Productos',
        type: 'text',
        textAlign: 'center',
        sortable: true
    },
    {
        field: 'total',
        header: 'Total',
        type: 'numeric',
        pipe: 'localCurrency',
        textAlign: 'center',
        sortable: true
    },
    {
        field: 'fecha',
        header: 'Fecha',
        type: 'date',
        pipe: 'date',
        textAlign: 'center',
        sortable: true
    },
    {
        field: 'observaciones',
        header: 'Observaciones',
        type: 'text',
        textAlign: 'center',
        sortable: false
    },
    {
        field: 'estado',
        header: 'Estado',
        type: 'text',
        textAlign: 'center',
        sortable: true
    }
];
