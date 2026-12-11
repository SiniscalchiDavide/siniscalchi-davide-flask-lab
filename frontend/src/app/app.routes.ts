import { Routes } from '@angular/router';
import { Profilo } from './profilo/profilo';
import { TabellaCitta } from './tabella-citta/tabella-citta';

export const routes: Routes = [
    { path: '', redirectTo: 'profilo', pathMatch: 'full' },
    { path: 'profilo', component: Profilo },
    { path: 'citta', component: TabellaCitta },
    { path: '**', redirectTo: 'profilo' },
];