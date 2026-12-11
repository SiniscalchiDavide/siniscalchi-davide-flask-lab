import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TabellaCitta } from './tabella-citta';

describe('TabellaCitta', () => {
  let component: TabellaCitta;
  let fixture: ComponentFixture<TabellaCitta>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabellaCitta],
    }).compileComponents();

    fixture = TestBed.createComponent(TabellaCitta);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
