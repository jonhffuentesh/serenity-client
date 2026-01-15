export interface FacturaProducto {
  producto: {
    id: number;
    nombre: string;
    precio: number;
  };
  cantidad: number;
}

export interface Factura {
  id?: number;
  serial?: string;
  mesaId: number;
  clienteId: number;
  auxiliarId: number;
  fecha: Date;
  total: number;
  observaciones?: string;
  detalles?: FacturaProducto[];
  cantidadProductos?: number;
  mesa?: {
    id: number;
    nombre: string;
  };
  cliente?: {
    id: number;
    nombre: string;
  };
  creador?: {
    id: number;
    nombre: string;
  };
  estado?: string;
}
