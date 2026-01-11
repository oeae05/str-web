import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DownloadService {
  downloadBlob(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();

    window.URL.revokeObjectURL(url);
  }

  extractFileName(disposition: string | null, defaultName: string): string {
    if (!disposition) return defaultName;
    const match = /filename\*?=(?:UTF-8''|")?([^;"']+)/i.exec(disposition);
    return match ? decodeURIComponent(match[1]) : defaultName;
  }
}
