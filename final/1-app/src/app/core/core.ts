import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Footer } from './components/footer/footer';
import { Header } from './components/header/header';

@Component({
  selector: 'app-core',
  imports: [Header, Footer, RouterModule],
  templateUrl: './core.html',
  styleUrl: './core.css',
})
export class Core {}
