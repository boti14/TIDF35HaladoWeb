import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { DestroyRef, inject, Injectable } from '@angular/core';
import { catchError, Observable, takeUntil, throwError } from 'rxjs';
import { Product } from '../interface/product.types';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  destroyRef = inject(DestroyRef);

  baseUri = 'http://localhost:3000';
  headers = new HttpHeaders().set('Content-Type', 'application/json');

  constructor(private http: HttpClient) {}

  // Create Product
  createProduct(data: Product): Observable<any> {
    const url = `${this.baseUri}/products`;
    return this.http.post(url, data).pipe(catchError(this.errorMgmt));
  }

  deleteProduct(id: string): Observable<any> {
    const url = `${this.baseUri}/products/${id}`;
    return this.http.delete(url).pipe(catchError(this.errorMgmt));
  }

  // Get all products
  getProducts(): Observable<any> {
    return this.http.get(`${this.baseUri}/products`).pipe(catchError(this.errorMgmt));
  }

  // Update product
  updateProduct(id: string, data: any): Observable<any> {
    const url = `${this.baseUri}/products/${id}`;
    return this.http.put(url, data).pipe(catchError(this.errorMgmt));
  }

  // Error handling
  errorMgmt(error: HttpErrorResponse) {
    let errorMessage = '';
    if (error.error instanceof ErrorEvent) {
      // Get client-side error
      errorMessage = error.error.message;
    } else {
      // Get server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    console.log(errorMessage);
    return throwError(errorMessage);
  }
}
