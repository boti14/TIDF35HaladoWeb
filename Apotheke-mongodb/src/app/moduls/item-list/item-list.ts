import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatLineModule, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Product } from '../../interface/product.types';
import { ApiService } from '../../services/api';
import { AddItem } from '../add-item/add-item';

@Component({
  selector: 'app-item-list',
  imports: [
    DatePipe,
    MatButtonModule,
    MatDatepickerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatLineModule,
    MatNativeDateModule,
    MatTableModule,
    MatToolbarModule,
  ],
  templateUrl: './item-list.html',
  styleUrl: './item-list.css',
})
export class ItemList implements OnInit {
  private readonly apiService = inject(ApiService);
  private readonly cdrefresh = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly _dialog = inject(MatDialog);

  displayedColumns: string[] = ['serialNumber', 'name', 'type', 'brand', 'date', 'control'];
  dataSource: Product[] = [];

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.apiService
      .getProducts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: Product[]) => {
          this.dataSource = data;
          this.cdrefresh.markForCheck();
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  onAdd(): void {
    const dialogRef = this._dialog.open(AddItem);

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((created: Product | undefined) => {
        if (created) {
          this.dataSource = [created, ...this.dataSource];
          this.cdrefresh.markForCheck();
        }
      });
  }

  onDelete(id: string): void {
    this.apiService
      .deleteProduct(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.dataSource = this.dataSource.filter((product: Product) => product.id !== id);
          this.cdrefresh.markForCheck();
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  onEdit(product: Product): void {
    const dialogRef = this._dialog.open(AddItem, {
      data: product,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result: Product | undefined) => {
        if (result) {
          this.dataSource = this.dataSource.map((item: Product) =>
            item.id === result.id ? result : item,
          );
          this.cdrefresh.markForCheck();
        }
      });
  }
}