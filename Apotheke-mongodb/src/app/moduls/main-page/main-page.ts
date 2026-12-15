import { Component, inject } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatLineModule, MatNativeDateModule,  } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

import { Router } from '@angular/router';
import { AddItem } from '../add-item/add-item';

@Component({
  selector: 'app-main-page',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatInputModule,
    MatLineModule,
    MatNativeDateModule,
    
  ],
  templateUrl: './main-page.html',
  styleUrl: './main-page.css',
})
export class MainPage {
  readonly router = inject(Router);
  private readonly _dialog: MatDialog = inject(MatDialog);

  //Ez a metódus megnyitja az AddItem komponenst egy dialógus ablakban, amikor a "Elem hozzáasása" gombra kattintunk
  openAddItemDialogForm(): void {
    this._dialog.open(AddItem);
  }

  //Ez a metódus navigál a lista oldalra, amikor a "Lista megtekintése" gombra kattintunk
  onNavigateToList(): void {
    this.router.navigate(['/', 'lista']);
  }
}
