import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { UserToken } from '../interfaces/user-token';

@Injectable({ providedIn: 'root' })
export class TokenService {
    private decodedToken: BehaviorSubject<UserToken | null>;
    decodedToken$: Observable<UserToken | null>;

    constructor() {
        this.decodedToken = new BehaviorSubject<UserToken | null>(this.getDecodedToken());
        this.decodedToken$ = this.decodedToken.asObservable();
    }

    setToken(token: string): void {
        localStorage.setItem('access_token', token);
        const decodedToken = this.getDecodedToken();
        this.decodedToken.next(decodedToken);
    }

    getToken(): string | null {
        return localStorage.getItem('access_token');
    }

    getRol(): number {
        const decode = this.getDecodedToken();
        return decode ? decode.rol.id : -1;
    }

    removeToken(): void {
        localStorage.removeItem('access_token');
        this.decodedToken.next(null);
    }

    existToken(): boolean {
        const token = this.getToken();
        return !!token;
    }

    private base64UrlDecode(str: string): string {
        // Reemplazar caracteres de URL-safe base64
        let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
        
        // Agregar padding si es necesario
        while (base64.length % 4) {
            base64 += '=';
        }
        
        try {
            // Decodificar base64 usando atob
            const binaryString = window.atob(base64);
            
            // Convertir la cadena binaria a bytes y luego a UTF-8
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            
            // Decodificar bytes a UTF-8 usando TextDecoder
            return new TextDecoder('utf-8').decode(bytes);
        } catch (e) {
            // Fallback: intentar decodificación directa
            return decodeURIComponent(escape(window.atob(base64)));
        }
    }

    getDecodedToken(): UserToken | null {
        const token = this.getToken();
        if (!token) {
            return null;
        }

        const parts = token.split('.');
        if (parts.length !== 3) {
            console.error('JWT must have 3 parts');
            return null;
        }

        try {
            // Decodificar el payload del JWT con soporte UTF-8
            const decodedPayload = this.base64UrlDecode(parts[1]);
            const decoded = JSON.parse(decodedPayload);
            return decoded;
        } catch (error) {
            console.error('Error decoding token:', error);
            return null;
        }
    }

    isExpired(): boolean {
        const token = this.getDecodedToken();
        if (!token) {
            return true;
        }
        const currentTime = Math.floor(Date.now() / 1000);
        return currentTime > token.exp;
    }

    isLoggedIn(): Observable<boolean> {
        return this.decodedToken$.pipe(
            map((token) => token && !this.isExpired())
        );
    }

    getAuxiliarId(): number {
        const userToken = this.getDecodedToken();
        if (userToken) {
            return userToken.auxiliar_id;
        }
        return -1;
    }
} 