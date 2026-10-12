import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../services/product.service';

@Component({
  selector: 'app-products',
  imports: [CommonModule, FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {

  product: Product = {
    name: '',
    price: 0,
    quantity: 0,
    category: ''
  };

  products: Product[] = [];
  productMessage = '';
  editingProduct = false;

  productSearch = '';
  selectedCategory = '';
  categories: string[] = [];
  selectedSort = '';

  constructor(
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.getProducts();
  }

  addProduct(): void {
    if (!this.product.name.trim()) {
      this.productMessage = 'Please enter product name.';
      return;
    }

    if (this.product.price <= 0) {
      this.productMessage = 'Please enter a valid price.';
      return;
    }

    if (this.product.quantity < 0) {
      this.productMessage = 'Please enter a valid quantity.';
      return;
    }

    if (!this.product.category.trim()) {
      this.productMessage = 'Please enter product category.';
      return;
    }

    this.productService
      .addProduct(this.product)
      .subscribe({
        next: (response) => {
          console.log('Product added:', response);
          this.productMessage = 'Product added successfully!';
          this.getProducts();

          this.product = {
            name: '',
            price: 0,
            quantity: 0,
            category: ''
          };
        },
        error: (error) => {
          console.error('Error adding product:', error);
          this.productMessage = 'Error adding product.';
        }
      });
  }

  getProducts(): void {
    this.productService
      .getProducts()
      .subscribe({
        next: (response) => {
          this.products = response;

          this.categories = [
            ...new Set(
              this.products
                .map(product => product.category)
                .filter(category => category && category.trim())
            )
          ];
        },
        error: (error) => {
          console.error('Error getting products:', error);
        }
      });
  }

  get filteredProducts(): Product[] {
    const search = this.productSearch.toLowerCase().trim();
    const category = this.selectedCategory.toLowerCase().trim();

    let filtered = this.products.filter(product => {
      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search);

      const matchesCategory =
        !category ||
        product.category.toLowerCase() === category;

      return matchesSearch && matchesCategory;
    });

    if (this.selectedSort === 'lowToHigh') {
      filtered = [...filtered].sort(
        (a, b) => a.price - b.price
      );
    }

    if (this.selectedSort === 'highToLow') {
      filtered = [...filtered].sort(
        (a, b) => b.price - a.price
      );
    }

    return filtered;
  }

  getStockStatus(quantity: number): string {
    if (quantity > 0) {
      return 'In Stock';
    }

    return 'Out of Stock';
  }

  editProduct(product: Product): void {
    this.product = {
      productId: product.productId,
      name: product.name,
      price: product.price,
      quantity: product.quantity,
      category: product.category
    };

    this.editingProduct = true;
    this.productMessage = 'Editing product...';
  }

  updateProduct(): void {
    if (!this.product.name.trim()) {
      this.productMessage = 'Please enter product name.';
      return;
    }

    if (this.product.price <= 0) {
      this.productMessage = 'Please enter a valid price.';
      return;
    }

    if (this.product.quantity < 0) {
      this.productMessage = 'Please enter a valid quantity.';
      return;
    }

    if (!this.product.category.trim()) {
      this.productMessage = 'Please enter product category.';
      return;
    }

    this.productService
      .updateProduct(this.product)
      .subscribe({
        next: (response) => {
          console.log('Product updated:', response);
          this.productMessage = 'Product updated successfully!';

          const index = this.products.findIndex(
            product => product.productId === this.product.productId
          );

          if (index !== -1) {
            this.products[index] = response;
          }

          this.categories = [
            ...new Set(
              this.products
                .map(product => product.category)
                .filter(category => category && category.trim())
            )
          ];

          this.product = {
            name: '',
            price: 0,
            quantity: 0,
            category: ''
          };

          this.editingProduct = false;
        },
        error: (error) => {
          console.error('Error updating product:', error);
          this.productMessage = 'Error updating product.';
        }
      });
  }

  cancelEdit(): void {
    this.product = {
      name: '',
      price: 0,
      quantity: 0,
      category: ''
    };

    this.editingProduct = false;
    this.productMessage = '';
  }
}