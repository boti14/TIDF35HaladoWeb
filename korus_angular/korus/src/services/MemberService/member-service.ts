import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Member } from '../../backend/model/Member';

@Injectable({
  providedIn: 'root',
})
export class MemberService {
  // Modern Angular injektálás (HttpClient segítségével küldünk HTTP kéréseket)
  private http = inject(HttpClient);

  // A Node.js backend végpontjának címe (ezt majd igazítsd a saját backend portodhoz/útvonaladhoz)
  private apiUrl = 'http://localhost:3000/api/members';

  // Lekéri az összes tagot a backendről
  getMembers(): Observable<Member[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      // Minden egyes bejövő nyers JSON objektumból készítünk egy valódi Member példányt
      map(rawMembers => rawMembers.map(item => new Member(item)))
    );
  }
}
