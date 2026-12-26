import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoadingController } from '@ionic/angular';
import { NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';

import { CatalogueComponent } from './catalogue-component.component';

describe('CatalogueComponent', () => {
  let component: CatalogueComponent;
  let fixture: ComponentFixture<CatalogueComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule, NgbPaginationModule],
      providers: [{ provide: LoadingController, useValue: {} }],
      declarations: [CatalogueComponent]
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CatalogueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function loadBooks(count: number) {
    const books = Array.from({ length: count }, (_, bookID) => ({ bookID, title: 'Book ' + bookID }));
    http.expectOne(req => req.url.endsWith('/books8f8fe52.json')).flush(books);
    http.expectOne(req => req.url.endsWith('/bookimage816b123.json')).flush([]);
    fixture.detectChanges();
  }

  it('renders only one page and keeps cart state when paging', () => {
    loadBooks(201);
    expect(fixture.nativeElement.querySelectorAll('.cards-item').length).toBe(100);
    component.showPage(3);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.cards-item').length).toBe(1);
    component.addToCart(component.bookList[0]);
    component.showPage(1);
    component.showPage(3);
    expect(component.bookList[0].cartCount).toBe(1);
  });

  it('searches later pages and resets the page when filtering or clearing', () => {
    loadBooks(201);
    component.showPage(2);
    component.search('Book 200');
    expect(component.page).toBe(1);
    expect(component.bookList.map(book => book.bookID)).toEqual([200]);
    component.search('');
    expect(component.results.length).toBe(201);
    expect(component.bookList[0].bookID).toBe(0);
  });

  it('hides pagination when fewer than 100 books are returned', () => {
    loadBooks(2);
    expect(component.bookList.length).toBe(2);
    expect(fixture.nativeElement.querySelector('ngb-pagination')).toBeNull();
  });
});
