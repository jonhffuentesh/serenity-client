import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, take, forkJoin } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';

// Servicios
import { ClientesService } from '../../services/clientes.service';
import { TipoIdentificacionService } from 'src/app/modules/tipo-identificacion/services/tipo-identificacion.service';
import { TipoGeneroService } from 'src/app/modules/tipo-genero/services/tipo-genero.service';
import { EstadoCivilService } from 'src/app/modules/estado-civil/services/estado-civil.service';

// Interfaces
import { Cliente } from '../../interfaces/cliente.interface';
import { TipoIdentificacionInterface } from 'src/app/modules/tipo-identificacion/interfaces/tipo-identificacion.interface';
import { TipoGeneroInterface } from 'src/app/modules/tipo-genero/interfaces/tipo-genero.interface';
import { EstadoCivilInterface } from 'src/app/modules/estado-civil/interfaces/estado-civil.interface';

@Component({
    selector: 'app-clientes-add',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, ToastModule, CardModule, ProgressSpinnerModule, DropdownModule, ButtonModule, SelectModule, DatePickerModule],
    providers: [MessageService],
    templateUrl: './clientes-add.component.html'
})
export class ClientesAddComponent implements OnInit, OnDestroy {
    // ===== PROPIEDADES PÚBLICAS =====
    public clienteForm: FormGroup;
    public loading = false;
    public tiposIdentificacion: TipoIdentificacionInterface[] = [];
    public tiposGenero: TipoGeneroInterface[] = [];
    public estadosCiviles: EstadoCivilInterface[] = [];
    public isEditMode = false;
    public clienteId: number | null = null;
    public maxDate: Date = new Date();

    // ===== PROPIEDADES PRIVADAS =====
    private subscription = new Subscription();

    // ===== CONSTRUCTOR =====
    constructor(
        private fb: FormBuilder,
        private clientesService: ClientesService,
        private messageService: MessageService,
        private tipoIdentificacionService: TipoIdentificacionService,
        private tipoGeneroService: TipoGeneroService,
        private estadoCivilService: EstadoCivilService,
        private route: ActivatedRoute,
        private router: Router
    ) {
        this.clienteForm = this.createEmptyForm();
    }

    // ===== LIFECYCLE HOOKS =====
    ngOnInit(): void {
        this.initializeComponent();
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }

    // ===== MÉTODOS PÚBLICOS =====

    /**
     * Maneja el envío del formulario
     * Determina si es creación o actualización basado en el modo
     */
    public onSubmit(): void {
        if (!this.isFormValid()) {
            this.handleInvalidForm();
            return;
        }

        this.setLoadingState(true);

        if (this.isEditMode) {
            this.updateCliente();
        } else {
            this.createCliente();
        }
    }

    /**
     * Cancela la operación y navega de vuelta
     */
    public onCancel(): void {
        this.router.navigate(['/clientes']);
    }

    /**
     * Elimina el cliente actual (solo en modo edición)
     */
    public deleteCliente(): void {
        if (!this.isEditMode || !this.clienteId) {
            this.showWarning('No se puede eliminar un cliente que no existe');
            return;
        }

        this.setLoadingState(true);
        this.performDeleteCliente();
    }

    // ===== MÉTODOS PRIVADOS - FORMULARIOS =====

    /**
     * Crea un formulario vacío para un nuevo cliente
     */
    private createEmptyForm(): FormGroup {
        return this.fb.group({
            nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
            apellido: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
            fechaNacimiento: [null, Validators.required],
            tipoIdentificacionId: [null, Validators.required],
            tipoGeneroId: [null, Validators.required],
            estadoCivilId: [null, Validators.required],
            identificacion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(20)]],
            telefono: [null, [Validators.required, Validators.pattern('^[0-9]+$'), Validators.minLength(7), Validators.maxLength(15)]],
            observaciones: ['', Validators.maxLength(500)]
        });
    }

    /**
     * Crea un formulario pre-llenado para editar un cliente existente
     */
    private createFormFromCliente(cliente: Cliente): FormGroup {
        return this.fb.group({
            id: [cliente.id],
            nombre: [cliente.nombre, [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
            apellido: [cliente.apellido, [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
            fechaNacimiento: [cliente.fechaNacimiento ? new Date(cliente.fechaNacimiento) : null, Validators.required],
            tipoIdentificacionId: [cliente.tipoIdentificacionId, Validators.required],
            tipoGeneroId: [cliente.tipoGeneroId, Validators.required],
            estadoCivilId: [cliente.estadoCivilId, Validators.required],
            identificacion: [cliente.identificacion, [Validators.required, Validators.minLength(5), Validators.maxLength(20)]],
            telefono: [cliente.telefono, [Validators.required, Validators.pattern('^[0-9]+$'), Validators.minLength(7), Validators.maxLength(15)]],
            observaciones: [cliente.observaciones || '', Validators.maxLength(500)]
        });
    }

    /**
     * Valida si el formulario es válido
     */
    private isFormValid(): boolean {
        return this.clienteForm.valid;
    }

    /**
     * Marca todos los campos del formulario como tocados para mostrar errores
     */
    private markFormAsTouched(): void {
        Object.keys(this.clienteForm.controls).forEach((key) => {
            const control = this.clienteForm.get(key);
            control?.markAsTouched();
        });
    }

    /**
     * Resetea el formulario a su estado inicial
     */
    private resetForm(): void {
        this.clienteForm.reset();
        Object.keys(this.clienteForm.controls).forEach((key) => {
            const control = this.clienteForm.get(key);
            control?.markAsUntouched();
            control?.markAsPristine();
        });
    }

    /**
     * Convierte los valores del formulario a un objeto Cliente
     */
    private getClienteFromForm(): Cliente {
        return this.clienteForm.value as Cliente;
    }

    // ===== MÉTODOS PRIVADOS - INICIALIZACIÓN =====

    /**
     * Inicializa el componente
     */
    private initializeComponent(): void {
        // Cargar tipos de identificación y tipos de género en paralelo
        forkJoin({
            tiposIdentificacion: this.tipoIdentificacionService.getAll().pipe(take(1)),
            tiposGenero: this.tipoGeneroService.getAll().pipe(take(1)),
            estadosCiviles: this.estadoCivilService.getAll().pipe(take(1))
        }).subscribe({
            next: (data) => {
                this.tiposIdentificacion = data.tiposIdentificacion;
                this.tiposGenero = data.tiposGenero;
                this.estadosCiviles = data.estadosCiviles;
                // Verificar modo edición después de tener todos los datos
                this.checkEditMode();
            },
            error: (error) => {
                // Si falla alguna de las llamadas, mostrar error
                this.showLoadTipoIdentificacionError();
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'No se pudieron cargar los datos necesarios'
                });
            }
        });
    }

    /**
     * Verifica si estamos en modo edición y carga los datos del cliente
     */
    private checkEditMode(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.clienteId = +id;
            this.loadClienteForEdit(+id);
        }
    }

    /**
     * Carga un cliente específico para editar
     */
    private loadClienteForEdit(id: number): void {
        this.subscription.add(
            this.clientesService
                .getCliente(id)
                .pipe(take(1))
                .subscribe({
                    next: (cliente) => {
                        this.clienteForm = this.createFormFromCliente(cliente);
                        // Marcar el formulario como válido para permitir guardar inmediatamente
                        this.clienteForm.markAsTouched();
                        this.clienteForm.markAsDirty();
                        // Log para depuración
                    },
                    error: () => {
                        this.showLoadClienteError();
                        this.router.navigate(['/clientes']);
                    }
                })
        );
    }

    // ===== MÉTODOS PRIVADOS - VALIDACIÓN =====

    /**
     * Maneja el caso de formulario inválido
     */
    private handleInvalidForm(): void {
        this.markFormAsTouched();
        this.showInvalidFormError();
    }

    // ===== MÉTODOS PRIVADOS - OPERACIONES CRUD =====

    /**
     * Crea un nuevo cliente
     */
    private createCliente(): void {
        const cliente = this.getClienteFromForm();

        this.subscription.add(
            this.clientesService
                .crearCliente(cliente)
                .pipe(take(1))
                .subscribe({
                    next: () => this.handleCreateSuccess(),
                    error: () => this.handleCreateError()
                })
        );
    }

    /**
     * Actualiza un cliente existente
     */
    private updateCliente(): void {
        if (!this.clienteId) {
            this.handleUpdateError();
            return;
        }

        const cliente = this.getClienteFromForm();

        this.subscription.add(
            this.clientesService
                .actualizarCliente(this.clienteId, cliente)
                .pipe(take(1))
                .subscribe({
                    next: () => this.handleUpdateSuccess(),
                    error: () => this.handleUpdateError()
                })
        );
    }

    /**
     * Elimina un cliente
     */
    private performDeleteCliente(): void {
        if (!this.clienteId) {
            this.handleDeleteError();
            return;
        }

        this.subscription.add(
            this.clientesService
                .eliminarCliente(this.clienteId)
                .pipe(take(1))
                .subscribe({
                    next: () => this.handleDeleteSuccess(),
                    error: () => this.handleDeleteError()
                })
        );
    }

    // ===== MÉTODOS PRIVADOS - MANEJO DE ÉXITO =====

    /**
     * Maneja el éxito de la creación
     */
    private handleCreateSuccess(): void {
        this.showCreateSuccess();
        this.setLoadingState(false);
        this.navigateToList();
    }

    /**
     * Maneja el éxito de la actualización
     */
    private handleUpdateSuccess(): void {
        this.showUpdateSuccess();
        this.navigateToList();
    }

    /**
     * Maneja el éxito de la eliminación
     */
    private handleDeleteSuccess(): void {
        this.showDeleteSuccess();
        this.navigateToList();
    }

    // ===== MÉTODOS PRIVADOS - MANEJO DE ERRORES =====

    /**
     * Maneja el error de la creación
     */
    private handleCreateError(): void {
        this.showCreateError();
        this.setLoadingState(false);
    }

    /**
     * Maneja el error de la actualización
     */
    private handleUpdateError(): void {
        this.showUpdateError();
        this.setLoadingState(false);
    }

    /**
     * Maneja el error de la eliminación
     */
    private handleDeleteError(): void {
        this.showDeleteError();
        this.setLoadingState(false);
    }

    // ===== MÉTODOS PRIVADOS - NOTIFICACIONES =====

    /**
     * Muestra notificación de éxito al crear un cliente
     */
    private showCreateSuccess(): void {
        this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Cliente creado correctamente'
        });
    }

    /**
     * Muestra notificación de éxito al actualizar un cliente
     */
    private showUpdateSuccess(): void {
        this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Cliente actualizado correctamente'
        });
    }

    /**
     * Muestra notificación de éxito al eliminar un cliente
     */
    private showDeleteSuccess(): void {
        this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Cliente eliminado correctamente'
        });
    }

    /**
     * Muestra notificación de error al crear un cliente
     */
    private showCreateError(): void {
        this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo crear el cliente. Por favor, intente nuevamente.'
        });
    }

    /**
     * Muestra notificación de error al actualizar un cliente
     */
    private showUpdateError(): void {
        this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo actualizar el cliente. Por favor, intente nuevamente.'
        });
    }

    /**
     * Muestra notificación de error al eliminar un cliente
     */
    private showDeleteError(): void {
        this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo eliminar el cliente. Por favor, intente nuevamente.'
        });
    }

    /**
     * Muestra notificación de error al cargar tipos de identificación
     */
    private showLoadTipoIdentificacionError(): void {
        this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los tipos de identificación'
        });
    }

    /**
     * Muestra notificación de error al cargar cliente para editar
     */
    private showLoadClienteError(): void {
        this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo cargar la información del cliente'
        });
    }

    /**
     * Muestra notificación de formulario inválido
     */
    private showInvalidFormError(): void {
        this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Por favor, complete todos los campos requeridos correctamente'
        });
    }

    /**
     * Muestra notificación de advertencia
     */
    private showWarning(message: string): void {
        this.messageService.add({
            severity: 'warn',
            summary: 'Advertencia',
            detail: message
        });
    }

    // ===== MÉTODOS PRIVADOS - UTILIDADES =====

    /**
     * Establece el estado de carga
     */
    private setLoadingState(loading: boolean): void {
        this.loading = loading;
    }

    /**
     * Navega a la lista de clientes
     */
    private navigateToList(): void {
        this.router.navigate(['/clientes']);
    }
}
