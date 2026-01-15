import { HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';

/**
 * Interceptor funcional para agregar el token de autenticación a las peticiones HTTP
 */
export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
    // Obtener el token del localStorage
    const token = localStorage.getItem('access_token');

    // Clonar la petición y agregar headers necesarios para UTF-8
    let authReq = req.clone({
        setHeaders: {
            'Accept': 'application/json; charset=utf-8',
            'Content-Type': req.headers.get('Content-Type') || 'application/json; charset=utf-8'
        }
    });

    // Si hay token, agregar el header de autorización
    if (token) {
        authReq = authReq.clone({
            headers: authReq.headers.set('Authorization', `Bearer ${token}`)
        });
    }

    return next(authReq);
};
