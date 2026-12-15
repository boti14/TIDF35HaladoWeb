import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { Product } from '../interface/product.types';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUri = 'http://localhost:3000/api';

  getProducts(): Observable<Product[]> {
    return this.http
      .get<Product[]>(`${this.baseUri}/products`)
      .pipe(catchError(this.errorMgmt));
  }

  createProduct(data: Omit<Product, 'id'>): Observable<Product> {
    return this.http
      .post<Product>(`${this.baseUri}/products`, data)
      .pipe(catchError(this.errorMgmt));
  }

  updateProduct(id: string, data: Partial<Product>): Observable<Product> {
    return this.http
      .put<Product>(`${this.baseUri}/products/${id}`, data)
      .pipe(catchError(this.errorMgmt));
  }

  deleteProduct(id: string): Observable<unknown> {
    return this.http
      .delete(`${this.baseUri}/products/${id}`)
      .pipe(catchError(this.errorMgmt));
  }

  private errorMgmt(error: HttpErrorResponse) {
    const errorMessage =
      error.error instanceof ErrorEvent
        ? error.error.message
        : `Error Code: ${error.status}\nMessage: ${error.message}`;
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}