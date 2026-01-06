import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
export class DownloadService {
    /**
     * Triggers a browser download for a given Blob.
     * @param blob The data blob to download.
     * @param fileName The name for the downloaded file.
     */
    downloadBlob(blob: Blob, fileName: string) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();

        // Free memory
        window.URL.revokeObjectURL(url);
    }

    /**
     * Extracts the filename from the Content-Disposition header.
     * @param disposition The Content-Disposition header string.
     * @param defaultName The default filename if extraction fails.
     */
    extractFileName(disposition: string | null, defaultName: string): string {
        if (!disposition) return defaultName;
        const match = /filename\*?=(?:UTF-8''|")?([^;"']+)/i.exec(disposition);
        return match ? decodeURIComponent(match[1]) : defaultName;
    }
}
