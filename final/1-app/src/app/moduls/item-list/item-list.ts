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
  // Kell az OnInit interface!
  apiService = inject(ApiService); //Beimportálom az ApiService-t, hogy tudjam használni a getProducts(), deleteProduct() és updateProduct() metódusokat
  cdrefresh = inject(ChangeDetectorRef); //Beimportálom a ChangeDetectorRef-et, hogy tudjam használni a markForCheck() metódust, amivel kézzel tudom jelezni az Angular-nak, hogy frissítse a nézetet, amikor a dataSource változik, mivel OnPush van beállítva a komponensre
  //Beimportálom a DestroyRef-et, hogy tudjam használni a takeUntilDestroyed operátort az Observable-ok leiratkozásához
  destroyRef = inject(DestroyRef); //Beimportálom a destroyRef-et, hogy tudjam használni a takeUntilDestroyed operátort az Observable-ok leiratkozásához
  private _dialog = inject(MatDialog); //Beimportálom a MatDialog-ot, hogy tudjam használni a dialógus ablakot
  displayedColumns: string[] = ['serialNumber', 'name', 'type', 'brand', 'date', 'control']; //Ez a tömb határozza meg, hogy milyen sorrendben jelenjenek meg az oszlopok a táblázatban, és hogy mely oszlopok legyenek láthatóak
  dataSource: Product[] = []; //Ez lesz a táblázat adatforrása, amit majd az API-ból töltünk fel

  ngOnInit(): void {
    // Betöltéskor feliratkozunk és elmentjük a tömbbe
    this.apiService
      .getProducts()
      .pipe(takeUntilDestroyed(this.destroyRef)) //használom a takeUntilDestroyed operátort, hogy automatikusan leiratkozzon az Observable-ról, amikor a komponens megsemmisül
      .subscribe((data: Product[]) => {
        this.dataSource = data; //Az API-ból kapott adatokat elmentjük a dataSource tömbbe, ami a táblázat adatforrása lesz
        this.cdrefresh.markForCheck(); //Kézzel kell jelezni az Angular-nak, hogy frissítse a nézetet, amikor a dataSource változik
      });
  }

  onDelete(id: string): void {
    this.apiService
      .deleteProduct(id)
      .pipe(takeUntilDestroyed(this.destroyRef)) //Az API-ból kapott adatokat elmentjük a dataSource tömbbe, ami a táblázat adatforrása lesz
      .subscribe(() => {
        // Itt a meglévő dataSource-t szűrjük
        this.dataSource = this.dataSource.filter((product: Product) => product.id !== id); //Frissítjük a dataSource-t úgy, hogy csak azok a termékek maradjanak benne, amiknek az id-ja nem egyezik meg a törölt termék id-jával

        // Mivel OnPush van, szólni kell a változásról
        this.cdrefresh.markForCheck(); //Kézzel kell jelezni az Angular-nak, hogy frissítse a nézetet, amikor a dataSource változik
      });
  }

  onEdit(product: Product): void {
    const dialogRef = this._dialog.open(AddItem, {
      //Megnyitom a dialógus ablakot, és átadom neki a kiválasztott termék adatait, hogy megjelenítse azokat a form-ban, és hogy tudja frissíteni a terméket a form adataival
      data: product, //átadom a kiválasztott termék adatait a dialógus ablaknak, hogy megjelenítse azokat a form-ban, és hogy tudja frissíteni a terméket a form adataival
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef)) //használom a takeUntilDestroyed operátort, hogy automatikusan leiratkozzon az Observable-ról, amikor a komponens megsemmisül
      .subscribe((result: Product) => {
        // Ha kaptunk vissza adatot, az azt jelenti, sikeres volt a mentés
        if (result) {
          const findProduct = this.dataSource.find((product: Product) => product.id === result.id); //Megkeressük a dataSource-ban azt a terméket, aminek az id-ja megegyezik a visszakapott termék id-jával, hogy frissíteni tudjuk annak az adatait a visszakapott termék adataival
          if (findProduct) {
            // Frissítjük a megtalált termék adatait
            findProduct.name = result.name;
            findProduct.type = result.type;
            findProduct.brand = result.brand;
            findProduct.serialNumber = result.serialNumber;
            findProduct.date = result.date;

            this.cdrefresh.markForCheck(); //Kézzel kell jelezni az Angular-nak, hogy frissítse a nézetet, amikor a dataSource változik
          }
        }
      });
  }
}
