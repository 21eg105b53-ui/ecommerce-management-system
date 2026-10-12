import { Component, OnInit } from '@angular/core';

import {ReactiveFormsModule,FormsModule,FormGroup,Validators,FormControl}
 from '@angular/forms';

import { UserService, User } from './services/user.service';
import { ProductService, Product } from './services/product.service';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  userForm = new FormGroup({
    name: new FormControl('', Validators.required),
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),
    password: new FormControl('12345', Validators.required),
    role: new FormControl('CUSTOMER')
  });

  users: User[] = [];
  message = '';

  loginForm = new FormGroup({
    email: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required)
  });

  loginMessage = '';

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

  cart: Product[] = [];
  cartMessage = '';

  constructor(
    private userService: UserService,
    private productService: ProductService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const savedCart = localStorage.getItem('cart');

    if (savedCart) {
      try {
        this.cart = JSON.parse(savedCart);
      } catch (error) {
        console.error('Error loading cart:', error);
        this.cart = [];
      }
    }
  }

  isValidEmail(): boolean {
    const email = this.userForm.value.email || '';

    const emailPattern =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    return emailPattern.test(email);
  }

  addUser(): void {
    if (this.userForm.invalid) {
      this.message = 'Please enter all required details correctly.';
      return;
    }

    const newUser: User = {
      name: this.userForm.value.name!,
      email: this.userForm.value.email!,
      password: this.userForm.value.password!,
      role: this.userForm.value.role || 'CUSTOMER'
    };

    this.userService.addUser(newUser).subscribe({
      next: (response) => {
        console.log('User added:', response);
        this.message = 'User added successfully!';
        this.getUsers();

        this.userForm.reset({
          name: '',
          email: '',
          password: '12345',
          role: 'CUSTOMER'
        });
      },
      error: (error) => {
        console.error('Error adding user:', error);
        this.message = 'Error adding user.';
      }
    });
  }

  getUsers(): void {
    this.userService
      .getUsers()
      .subscribe({
        next: (response) => {
          this.users = response;
        },
        error: (error) => {
          console.error('Error getting users:', error);
        }
      });
  }

  deleteAllUsers(): void {
    if (this.users.length === 0) {
      this.message = 'No registered users to delete.';
      return;
    }

    const usersToDelete = [...this.users];
    let deletedCount = 0;

    usersToDelete.forEach(user => {
      if (user.userId !== undefined) {
        this.userService
          .deleteUser(user.userId)
          .subscribe({
            next: () => {
              deletedCount++;

              if (deletedCount === usersToDelete.length) {
                this.users = [];
                this.message = 'All registered users deleted successfully!';
              }
            },
            error: (error) => {
              console.error('Error deleting user:', user.userId, error);
              this.message = 'Error deleting users.';
            }
          });
      }
    });
  }

  deleteUser(userId: number): void {
    this.userService
      .deleteUser(userId)
      .subscribe({
        next: () => {
          this.message = 'User deleted successfully.';
          this.getUsers();
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          this.message = 'Error deleting user.';
        }
      });
  }

  login(): void {
    if (this.loginForm.invalid) {
      this.loginMessage = 'Please enter email and password.';
      return;
    }

    const loginData = {
      email: this.loginForm.value.email!,
      password: this.loginForm.value.password!
    };

    this.authService.login(loginData).subscribe({
      next: (response) => {
        console.log('Login successful:', response);
        this.loginMessage = 'Login successful!';
        this.getUsers();
        this.getProducts();
      },
      error: (error) => {
        console.error('Login error:', error);
        this.loginMessage = 'Invalid email or password.';
      }
    });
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

          this.syncCartWithStock();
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

          this.syncCartWithStock();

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

  addToCart(product: Product): void {
    if (product.quantity <= 0) {
      this.cartMessage = 'This product is out of stock.';
      return;
    }

    const existingProduct = this.cart.find(
      item => item.productId === product.productId
    );

    if (existingProduct) {
      if (existingProduct.quantity < product.quantity) {
        existingProduct.quantity++;
        this.cartMessage = '';
      } else {
        this.cartMessage = 'Maximum available stock reached.';
        return;
      }
    } else {
      this.cart.push({
        productId: product.productId,
        name: product.name,
        price: product.price,
        quantity: 1,
        category: product.category
      });

      this.cartMessage = '';
    }

    this.saveCart();
  }

  increaseQuantity(productId: number | undefined): void {
    const item = this.cart.find(
      product => product.productId === productId
    );

    if (!item) {
      return;
    }

    const product = this.products.find(
      product => product.productId === productId
    );

    if (!product) {
      this.removeFromCart(productId);
      this.cartMessage = 'Product is no longer available.';
      return;
    }

    if (product.quantity <= 0) {
      this.removeFromCart(productId);
      this.cartMessage = 'Product is out of stock and was removed from the cart.';
      return;
    }

    if (item.quantity < product.quantity) {
      item.quantity++;
      this.cartMessage = '';
      this.saveCart();
    } else {
      this.cartMessage = 'Maximum available stock reached.';
    }
  }

  decreaseQuantity(productId: number | undefined): void {
    const item = this.cart.find(
      product => product.productId === productId
    );

    if (!item) {
      return;
    }

    if (item.quantity > 1) {
      item.quantity--;
      this.cartMessage = '';
      this.saveCart();
    } else {
      this.removeFromCart(productId);
    }
  }

  removeFromCart(productId: number | undefined): void {
    this.cart = this.cart.filter(
      item => item.productId !== productId
    );

    this.cartMessage = '';
    this.saveCart();
  }

  clearCart(): void {
    this.cart = [];
    localStorage.removeItem('cart');
    this.cartMessage = '';
  }

  get cartTotal(): number {
    return this.cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  private saveCart(): void {
    localStorage.setItem('cart', JSON.stringify(this.cart));
  }

  private syncCartWithStock(): void {
    let cartChanged = false;
    const updatedCart: Product[] = [];

    for (const cartItem of this.cart) {
      const product = this.products.find(
        item => item.productId === cartItem.productId
      );

      if (!product) {
        cartChanged = true;
        continue;
      }

      if (product.quantity <= 0) {
        cartChanged = true;
        continue;
      }

      if (cartItem.quantity > product.quantity) {
        cartItem.quantity = product.quantity;
        cartChanged = true;
      }

      cartItem.name = product.name;
      cartItem.price = product.price;
      cartItem.category = product.category;

      updatedCart.push(cartItem);
    }

    this.cart = updatedCart;

    if (cartChanged) {
      this.cartMessage = 'Cart was updated according to available stock.';
    }

    this.saveCart();
  }

  logout(): void {
    this.authService.logout();
    this.loginMessage = 'Logged out successfully.';
  }
}