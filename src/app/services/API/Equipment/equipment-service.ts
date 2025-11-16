import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {buildUrl} from 'build-url-ts';
import {environment} from '@env/environment';
import {APIResponse, IEquipment} from '@interfaces/response-types';

@Injectable({
  providedIn: 'root',
})
export class EquipmentService {

  http = inject(HttpClient);
  environment = environment;
  url = buildUrl(this.environment.apiUrl, {
    path: 'equipements',
  });

  getEquipmentList() {
    return this.http.get<APIResponse<IEquipment>>(this.url);
  }
}
