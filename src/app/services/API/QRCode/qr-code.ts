import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '@env/environment';
import {APIResponse, IQrCode} from '@interfaces/response-types';
import { buildUrl } from 'build-url-ts';

@Injectable({
  providedIn: 'root',
})
export class QrCode {



  environment = environment;

  url = buildUrl(this.environment.apiUrl, {
    path: 'ip',
  });

  http = inject(HttpClient);

  GetQRCodeUrl() {
    return this.http.get<APIResponse<IQrCode>>(this.url);
  }

}
