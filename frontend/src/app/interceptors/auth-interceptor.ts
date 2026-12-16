import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth.service';
import { TokenService } from '../services/token.service';

const REFRESH_FAILED = '__REFRESH_FAILED__';
let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = tokenService.getAccessToken();

  const publicUrls = [
    '/accounts/login/',
    '/accounts/register/',
    '/accounts/forgot-password/',
    '/accounts/reset-password/',
    '/accounts/refresh/',
  ];

  const isPublic = publicUrls.some((url) => req.url.includes(url));
  const isApiRequest =
    req.url.startsWith(environment.apiUrl) ||
    (!req.url.startsWith('http://') && !req.url.startsWith('https://'));

  let authReq = req;
  if (token && !isPublic && isApiRequest) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !isPublic &&
        isApiRequest
      ) {
        const refreshToken = tokenService.getRefreshToken();
        if (!refreshToken) {
          tokenService.logout();
          router.navigate(['/login']);
          return throwError(() => error);
        }

        if (!isRefreshing) {
          isRefreshing = true;
          refreshTokenSubject.next(null);

          return authService.refresh(refreshToken).pipe(
            switchMap((res: any) => {
              isRefreshing = false;
              const newAccess = res?.access;
              const newRefresh = res?.refresh;

              if (!newAccess) {
                refreshTokenSubject.next(REFRESH_FAILED);
                tokenService.logout();
                router.navigate(['/login']);
                return throwError(() => error);
              }

              tokenService.setAccessToken(newAccess);
              if (newRefresh) {
                tokenService.setRefreshToken(newRefresh);
              }

              refreshTokenSubject.next(newAccess);

              return next(
                req.clone({
                  setHeaders: {
                    Authorization: `Bearer ${newAccess}`,
                  },
                })
              );
            }),
            catchError((refreshErr) => {
              isRefreshing = false;
              refreshTokenSubject.next(REFRESH_FAILED);
              tokenService.logout();
              router.navigate(['/login']);
              return throwError(() => refreshErr);
            })
          );
        }

        return refreshTokenSubject.pipe(
          filter((value): value is string => value !== null),
          take(1),
          switchMap((value) => {
            if (value === REFRESH_FAILED) {
              return throwError(() => error);
            }
            return next(
              req.clone({
                setHeaders: {
                  Authorization: `Bearer ${value}`,
                },
              })
            );
          })
        );
      }

      return throwError(() => error);
    })
  );
};
