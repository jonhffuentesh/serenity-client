import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturasModalComponent } from './facturas-modal.component';

describe('FacturasAddComponent', () => {
    let component: FacturasModalComponent;
    let fixture: ComponentFixture<FacturasModalComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [FacturasModalComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(FacturasModalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
