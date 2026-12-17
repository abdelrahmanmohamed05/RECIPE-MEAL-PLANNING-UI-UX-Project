import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ShoppingItem } from '../models/shopping-item';
import { AuthService } from '../services/auth.service';
import { ShoppingService } from '../services/shopping.service';

// MEMBER 6 - Shopping list: add, mark as purchased, delete (items are added manually)
@Component({
  selector: 'app-shopping-list',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './shopping-list.component.html',
  styleUrl: './shopping-list.component.css',
})
export class ShoppingListComponent implements OnInit {
  items: ShoppingItem[] = [];
  newItemName = '';
  loading = true;
  errorMessage = '';

  constructor(
    private auth: AuthService,
    private shoppingService: ShoppingService,
  ) {}

  ngOnInit(): void {
    this.shoppingService.getByUser(this.auth.userId).subscribe({
      next: (items) => {
        this.items = items;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Could not load the shopping list. Is JSON Server running?';
        this.loading = false;
      },
    });
  }

  get remainingCount(): number {
    return this.items.filter((item) => !item.purchased).length;
  }

  add(): void {
    const name = this.newItemName.trim();
    if (!name) {
      return;
    }
    this.shoppingService
      .add({ userId: this.auth.userId, name, purchased: false })
      .subscribe((item) => {
        this.items = [...this.items, item];
        this.newItemName = '';
      });
  }

  togglePurchased(item: ShoppingItem): void {
    this.shoppingService.setPurchased(item.id!, !item.purchased).subscribe((saved) => {
      item.purchased = saved.purchased;
    });
  }

  remove(item: ShoppingItem): void {
    this.shoppingService.remove(item.id!).subscribe(() => {
      this.items = this.items.filter((i) => i.id !== item.id);
    });
  }
}
