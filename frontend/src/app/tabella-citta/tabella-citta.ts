import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatiService, Citta } from '../services/dati-service';

@Component({
  imports: [FormsModule],
  selector: 'app-tabella-citta',
  styleUrl: './tabella-citta.css',
  templateUrl: './tabella-citta.html',
})
export class TabellaCitta {
  private readonly datiService = inject(DatiService);
  readonly citta = signal<Citta[]>([]);
  readonly errore = signal<string | null>(null);
  readonly filtro = signal('');
  // si ricalcola da solo quando cambiano citta() o filtro()
  readonly cittaFiltrate = computed(() => {
    const testo = this.filtro().trim().toLowerCase();
    return this.citta().filter((c) => c.citta.toLowerCase().includes(testo) || c.regione.toLowerCase().includes(testo));
  });
  constructor() {
    this.datiService.getCitta().subscribe({
      next: (dati) => this.citta.set(dati),
      error: (err) => this.errore.set('Errore nel caricamento: ' + err.message),
    });
  }
}