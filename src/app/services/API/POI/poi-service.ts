import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {buildUrl} from 'build-url-ts';
import {APIResponse, IPointOfInterest} from '@interfaces/response-types';
import {environment} from '@env/environment';

@Injectable({
  providedIn: 'root',
})
export class PoiService {

  http = inject(HttpClient);
  environment = environment;
  url = buildUrl(this.environment.apiUrl, {
    path: 'interest-points',
  });

  getPOIList() {
    return this.http.get<APIResponse<IPointOfInterest[]>>(this.url);
  }

}
