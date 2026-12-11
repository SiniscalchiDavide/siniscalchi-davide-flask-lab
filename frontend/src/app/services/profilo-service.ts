import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ProfiloUtente {
    nome: string;
    ruolo: string;
    linguaggi: string[];
}
@Service()
export class ProfiloService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = environment.apiUrl;
    getProfilo(): Observable<ProfiloUtente> {
        return this.http.get<ProfiloUtente>(`${this.apiUrl}/profilo`);
    }
    getSaluto(nome: string): Observable<{ messaggio: string }> {
        return this.http.get<{ messaggio: string }>(`${this.apiUrl}/saluto/${encodeURIComponent(nome)}`);
    }
    getOra(): Observable<{ ora: string }> {
        return this.http.get<{ ora: string }>(`${this.apiUrl}/ora`);
    }
}