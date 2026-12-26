import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { StorageServiceService } from '../storage-service.service';
import { LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-catalogue-component',
  templateUrl: './catalogue-component.component.html',
  styleUrls: ['./catalogue-component.component.scss']
})
export class CatalogueComponent implements OnInit {

  @Input('fromPage') sourcePage;
  loading: boolean = true;
  bookList:any[]=[];
  cartList:any[]=[];
  readonly pageSize = 100;
  page = 1;
  results: any[] = [];
  private catalogue: any[] = [];
  cartTotal: number=0;
  constructor(private loadingController:LoadingController,private http:HttpClient,private storageService:StorageServiceService,private router:Router) { }

  ngOnInit(): void {
    console.log(this.sourcePage);
    if(this.sourcePage=='Cart'){
      this.bookList=this.storageService.getCartList();
      this.cartList=this.storageService.getCartList();
      let s=0;
      this.cartList.map((obj)=>{
        s+=obj.price
      })
      this.cartTotal=s;
      this.storageService.setCartValue(this.cartTotal);
      this.loading=false;
    }else{
      this.getBooks();
    }
  }

  getBooks() {
    const base = 'https://s3-ap-southeast-1.amazonaws.com/he-public-data/';
    forkJoin({
      books: this.http.get<any[]>(base + 'books8f8fe52.json'),
      images: this.http.get<{ Image: string }[]>(base + 'bookimage816b123.json').pipe(
        catchError(() => of([]))
      )
    }).subscribe(({ books, images }) => {
      this.catalogue = books.map(book => ({
        ...book,
        url: images[Math.floor(Math.random() * images.length)]?.Image,
        cartCount: 0
      }));
      this.storageService.setBookList(this.catalogue);
      this.search('');
      this.loading = false;
    });
  }

  search(title: string) {
    this.results = title.trim()
      ? this.catalogue.filter(book => book.title.includes(title))
      : this.catalogue;
    this.showPage(1);
  }

  showPage(page: number) {
    this.page = page;
    const start = (page - 1) * this.pageSize;
    this.bookList = this.results.slice(start, start + this.pageSize);
  }

  addToCart(book:any){
    this.cartList.push(book);
    this.storageService.setCartList(this.cartList);
    console.log(this.cartList.length+"--");
    this.storageService.cartCount.next(this.cartList.length);
    book.cartCount+=1;
  }

  removeFromCart(book:any){
    if(this.sourcePage=='Cart'){
      console.log(this.cartTotal);
      this.bookList=this.bookList.filter((b)=>{
        return (b.bookID!=book.bookID)
      })
    }
    book.cartCount-=1;
    this.cartList = this.cartList.filter((b)=>{
      return (b.bookID!=book.bookID)
    })
    this.storageService.cartCount.next(this.cartList.length);
    this.storageService.setCartList(this.cartList);
    let s=0;
      this.cartList.map((obj)=>{
        s+=obj.price
      })
    this.cartTotal=s;
    this.storageService.setCartValue(s);
  }


  goToHome(){
    this.router.navigate(['home']);
  }

  Checkout(){
    this.router.navigate(['submit']);
  }
}
