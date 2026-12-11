import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Citta {
    citta: string;
    regione: string;
    popolazione: number;
}
@Service()
export class DatiService {
    private readonly http = inject(HttpClient);
    getCitta(): Observable<Citta[]> {
        return this.http.get<Citta[]>(`${environment.apiUrl}/dati`);
    }
}