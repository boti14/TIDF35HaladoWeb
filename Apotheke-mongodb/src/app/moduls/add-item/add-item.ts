import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAnchor } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Brand } from '../../interface/brand.types';
import { Product } from '../../interface/product.types';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-add-item',
  imports: [
    MatAnchor,
    MatDatepickerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './add-item.html',
  styleUrl: './add-item.css',
})
export class AddItem implements OnInit {
  dialogRef = inject(MatDialogRef<AddItem>);
  destroyRef = inject(DestroyRef);
  apiService = inject(ApiService);
  formGroup!: FormGroup;

  brands: Brand[] = [
    { value: 'avtek', viewValue: 'Avtek' },
    { value: 'samsung', viewValue: 'Samsung' },
    { value: 'smart', viewValue: 'SMART Technologies' },
    { value: 'skc', viewValue: 'Skc Ava' },
    { value: 'promethean', viewValue: 'Promethean' },
  ];

  private readonly receivedData: Product = inject(MAT_DIALOG_DATA);

  ngOnInit(): void {
    this.formCreate();

    if (this.receivedData) {
      this.formGroup.patchValue({
        id: this.receivedData.id,
        name: this.receivedData.name,
        type: this.receivedData.type,
        brand: this.receivedData.brand,
        serialNumber: this.receivedData.serialNumber,
        date: this.receivedData.date,
      });
    }
  }

  formCreate(): FormGroup {
    return (this.formGroup = new FormGroup({
      id: new FormControl<string | undefined>(undefined),
      name: new FormControl<string | undefined>(undefined, {
        validators: [Validators.required],
      }),
      type: new FormControl<string | undefined>(undefined, {
        validators: [Validators.required],
      }),
      brand: new FormControl<string | undefined>(undefined, {
        validators: [Validators.required],
      }),
      serialNumber: new FormControl<number | undefined>(undefined, {
        validators: [Validators.required],
      }),
      date: new FormControl<Date | undefined>(undefined, {
        validators: [Validators.required],
      }),
    }));
  }

  onClose(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { id, ...productData } = this.formGroup.value;

    if (id) {
      this.apiService
        .updateProduct(id, productData)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (updated) => {
            this.dialogRef.close(updated);
          },
          error: (err) => {
            console.error(err);
          },
        });
    } else {
      this.apiService
        .createProduct(productData)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (created) => {
            this.dialogRef.close(created);
          },
          error: (err) => {
            console.error(err);
          },
        });
    }
  }
}