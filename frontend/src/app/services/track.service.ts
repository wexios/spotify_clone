import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Track {
    id: number;
    title: string;
    audioFilePath: string;
    coverImagePath: string;
    durationMs: number;
    artistId?: number;
    artist?: any;
}

@Injectable({
    providedIn: 'root'
})
export class TrackService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:5000/api/tracks';

    getTracks(): Observable<Track[]> {
        return this.http.get<Track[]>(this.apiUrl);
    }

    searchTracks(query: string): Observable<Track[]> {
        return this.http.get<Track[]>(`${this.apiUrl}/search?query=${encodeURIComponent(query)}`);
    }

    uploadTrack(formData: FormData): Observable<Track> {
        return this.http.post<Track>(`${this.apiUrl}/upload`, formData);
    }

    getStreamUrl(id: number): string {
        return `${this.apiUrl}/${id}/stream`;
    }
}
