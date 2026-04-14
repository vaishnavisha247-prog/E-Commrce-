import { Injectable } from '@angular/core';
@Injectable({
  providedIn: 'root'
})
export class CookieServiceComponent {

  token: string | null = null;

  constructor() {
    this.token = this.readCookie('token');
  }


  hasToken(): string | null {
    return this.token;
  }

  private readCookie(name: string): string | null {
    const all = typeof document !== 'undefined' ? document.cookie : '';
    if (!all) return null;

    const encoded = encodeURIComponent(name) + '=';
    const pair = all
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(encoded));

    return pair ? decodeURIComponent(pair.substring(encoded.length)) : null;
  }

}
