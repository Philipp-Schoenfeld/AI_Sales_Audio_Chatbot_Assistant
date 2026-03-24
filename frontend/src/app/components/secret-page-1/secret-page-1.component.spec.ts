import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SecretPage1Component } from './secret-page-1.component';

describe('SecretPage1Component', () => {
  let component: SecretPage1Component;
  let fixture: ComponentFixture<SecretPage1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SecretPage1Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SecretPage1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
