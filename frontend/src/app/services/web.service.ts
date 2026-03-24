import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { tap, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class WebService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getCsrfToken(): string {
    return (
      document.cookie
        .split('; ')
        .find((row) => row.startsWith('csrf_access_token'))
        ?.split('=')[1] || ''
    );
  }

  private getHeaders(additionalHeaders?: HttpHeaders): HttpHeaders {
    let headers = additionalHeaders || new HttpHeaders();
    const csrfToken = this.getCsrfToken();
    if (csrfToken) {
      headers = headers.set('X-CSRF-TOKEN', csrfToken);
    }
    headers = headers.set('Content-Type', 'application/json');
    return headers;
  }

  get<T>(
    endpoint: string,
    params?: HttpParams,
    headers?: HttpHeaders
  ): Observable<T> {
    const url = `${this.baseUrl}/${endpoint}`;
    console.log(`GET Request: ${url}`, { params });

    return this.http
      .get<T>(url, {
        params,
        headers: this.getHeaders(headers),
        withCredentials: true,
      })
      .pipe(
        tap((response) => console.log(`GET Response (${endpoint}):`, response)),
        catchError((error) => {
          console.error(`GET Error (${endpoint}):`, error);
          throw error;
        })
      );
  }

  post<T, U>(endpoint: string, body: T, headers?: HttpHeaders): Observable<U> {
    const url = `${this.baseUrl}/${endpoint}`;
    console.log(`POST Request: ${url}`, { body });

    return this.http
      .post<U>(url, body, {
        headers: this.getHeaders(headers),
        withCredentials: true,
      })
      .pipe(
        tap((response) =>
          console.log(`POST Response (${endpoint}):`, response)
        ),
        catchError((error) => {
          console.error(`POST Error (${endpoint}):`, error);
          throw error;
        })
      );
  }

  put<T, U>(endpoint: string, body: T, headers?: HttpHeaders): Observable<U> {
    const url = `${this.baseUrl}/${endpoint}`;
    console.log(`PUT Request: ${url}`, { body });

    return this.http
      .put<U>(url, body, {
        headers: this.getHeaders(headers),
        withCredentials: true,
      })
      .pipe(
        tap((response) => console.log(`PUT Response (${endpoint}):`, response)),
        catchError((error) => {
          console.error(`PUT Error (${endpoint}):`, error);
          throw error;
        })
      );
  }

  delete<T>(endpoint: string, headers?: HttpHeaders): Observable<T> {
    const url = `${this.baseUrl}/${endpoint}`;
    console.log(`DELETE Request: ${url}`);

    return this.http
      .delete<T>(url, {
        headers: this.getHeaders(headers),
        withCredentials: true,
      })
      .pipe(
        tap((response) =>
          console.log(`DELETE Response (${endpoint}):`, response)
        ),
        catchError((error) => {
          console.error(`DELETE Error (${endpoint}):`, error);
          throw error;
        })
      );
  }
}