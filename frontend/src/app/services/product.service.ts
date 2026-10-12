import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  productId?: number;
  name: string;
  price: number;
  quantity: number;
  category: string;
}

@Injectable({providedIn: 'root'
})

export class ProductService {

  private apiUrl = 'http://localhost:9091/products';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  addProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(
      this.apiUrl,product,{ headers: this.getHeaders() }
    );
  }

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(
      this.apiUrl,{ headers: this.getHeaders() }
    );
  }

  updateProduct(product: Product): Observable<Product> {
    return this.http.put<Product>(
      `${this.apiUrl}/${product.productId}`,
      product,
      { headers: this.getHeaders() }
    );
  }
}