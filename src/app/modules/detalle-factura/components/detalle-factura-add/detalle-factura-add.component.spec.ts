import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetalleFacturaAddComponent } from './detalle-factura-add.component';

describe('DetalleFacturaAddComponent', () => {
  let component: DetalleFacturaAddComponent;
  let fixture: ComponentFixture<DetalleFacturaAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalleFacturaAddComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetalleFacturaAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
