import { Routes } from '@angular/router';
mport { MembersComponent } from './components/members/members.component';
import { EventsComponent } from './components/events/events.component';
import { RepertoireComponent } from './components/repertoire/repertoire.component';

export const routes: Routes = [
    // Alapértelmezett oldal: ha simán megnyitod a főcímet, a tagokhoz visz
    { path: '', redirectTo: 'members', pathMatch: 'full' },

    { path: 'members', component: MembersComponent },
    { path: 'events', component: EventsComponent },
    { path: 'repertoire', component: RepertoireComponent },

    // Ha valaki ismeretlen URL-t ír be, visszairányít a tagokhoz
    { path: '**', redirectTo: 'members' }
];
