import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {IPResponse} from '../../../interfaces/response-types';

@Injectable({
  providedIn: 'root',
})
export class QrCode {



  environment = environment;
  url = this.environment.apiUrl + 'ip';
  http = inject(HttpClient);

  GetQRCodeUrl() {
    return this.http.get<IPResponse>(this.url);
  }

}
