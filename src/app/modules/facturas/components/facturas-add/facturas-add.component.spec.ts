import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturasAddComponent } from './facturas-add.component';

describe('FacturasAddComponent', () => {
  let component: FacturasAddComponent;
  let fixture: ComponentFixture<FacturasAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FacturasAddComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacturasAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
