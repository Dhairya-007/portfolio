import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should create the app', () => {
    expect(TestBed.createComponent(App).componentInstance).toBeTruthy();
  });

  it('should render the name in the hero', () => {
    const h1 = render().querySelector('h1');
    expect(h1?.textContent).toContain('Dhairya');
    expect(h1?.textContent).toContain('Oza');
  });

  it('should lead with the full stack AI engineer positioning', () => {
    const chips = render().querySelectorAll('.chip');
    const text = Array.from(chips)
      .map((c) => c.textContent ?? '')
      .join(' ');
    expect(text).toContain('Full Stack AI Engineer');
    expect(text).toContain('Forward Deployed Engineer');
  });

  it('should draw the editor chrome', () => {
    const el = render();
    expect(el.querySelector('.titlebar')).toBeTruthy();
    expect(el.querySelector('.activitybar')).toBeTruthy();
    expect(el.querySelector('.statusbar')).toBeTruthy();
    expect(el.querySelectorAll('.tree-file').length).toBeGreaterThan(6);
  });

  it('should render every project under the default filter', () => {
    expect(render().querySelectorAll('.project').length).toBeGreaterThan(15);
  });

  it('should carry no em dashes or en dashes in the copy', () => {
    const text = render().textContent ?? '';
    expect(text).not.toContain('—');
    expect(text).not.toContain('–');
  });
});
