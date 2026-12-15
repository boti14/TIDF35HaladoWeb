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
import { MatNativeDateModule } from '@angular/material/core';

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
  //Beimportálom a MatDialogRef-et, hogy tudjam kezelni a dialógus ablakot
  dialogRef = inject(MatDialogRef<AddItem>);
  //Beimportálom a DestroyRef-et, hogy tudjam használni a takeUntilDestroyed operátort az Observable-ok leiratkozásához
  destroyRef = inject(DestroyRef);
  //Beimportálom az ApiService-t, hogy tudjam használni a createProduct metódust a form adatok lementéséhez
  apiService = inject(ApiService);
  //Létrehozok egy formGroup-ot, amiben lesznek a formControl-ok, amik majd a form-ban lesznek használva
  formGroup!: FormGroup;

  //Létrehozok egy tömböt a márkákkal, amit majd a select-ben fogok használni
  brands: Brand[] = [
    { value: 'avtek', viewValue: 'Avtek' },
    { value: 'samsung', viewValue: 'Samsung' },
    { value: 'smart', viewValue: 'SMART Technologies' },
    { value: 'skc', viewValue: 'Skc Ava' },
    { value: 'promethean', viewValue: 'Promethean' },
  ];

  //A konstruktorban beinjectálom a MAT_DIALOG_DATA-t, hogy megkapjam a kiválasztott termék adatait, amiket majd a form-ban fogok megjeleníteni, és amikkel majd frissíteni tudom a terméket a form adataival
  private readonly receivedData: Product = inject(MAT_DIALOG_DATA);

  //Az ngOnInit-ben meghívom a formCreate metódust, hogy létrehozzam a formGroup-ot és a formControl-okat
  ngOnInit(): void {
    this.formCreate();

    //Ha kaptunk adatot a MAT_DIALOG_DATA-ból, akkor kitöltöm a formGroup-ot a kapott adatokkal, hogy megjelenjenek a form-ban, és hogy tudjam frissíteni a terméket a form adataival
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

  //létrehozok egy formGroup-ot, amiben lesznek a formControl-ok, amik majd a form-ban lesznek használva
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

  //Metódus a dialógus ablak bezárásához
  onClose(): void {
    this.dialogRef.close();
  }

  //Metódus a form adatok lementése
  onSave(): void {
    if (this.formGroup.value.id) {
      this.apiService
        .updateProduct(this.formGroup.value.id, this.formGroup.value) //meghívom a updateProduct metódust az ApiService-ben, és átadom neki a formGroup értékét, ami egy objektum lesz a formControl-ok neveivel és értékeivel
        .pipe(takeUntilDestroyed(this.destroyRef)) //használom a takeUntilDestroyed operátort, hogy automatikusan leiratkozzon az Observable-ról, amikor a komponens megsemmisül
        .subscribe({
          next: () => {
            this.dialogRef.close(this.formGroup.value); //bezárom a dialógus ablakot, és átadom neki a formGroup értékét, hogy frissítse a listában a terméket
          },
          error: (err) => {
            console.log(err);
          },
        });
    } else {
      this.apiService
        .createProduct(this.formGroup.value) //meghívom a createProduct metódust az ApiService-ben, és átadom neki a formGroup értékét, ami egy objektum lesz a formControl-ok neveivel és értékeivel
        .pipe(takeUntilDestroyed(this.destroyRef)) //használom a takeUntilDestroyed operátort, hogy automatikusan leiratkozzon az Observable-ról, amikor a komponens megsemmisül
        .subscribe({
          next: () => {
            this.dialogRef.close();
          },
          error: (err) => {
            console.log(err);
          },
        });
    }
  }
}
