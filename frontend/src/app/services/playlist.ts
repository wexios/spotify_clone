import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Track } from './track.service';
import { AuthService } from './auth.service';

export interface Playlist {
  id: number;
  title: string;
  userId: number;
  tracks: Track[];
}

@Injectable({
  providedIn: 'root'
})
export class PlaylistService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = 'http://localhost:5000/api/playlists';

  private playlistsSubject = new BehaviorSubject<Playlist[]>([]);
  public playlists$ = this.playlistsSubject.asObservable();

  constructor() {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.fetchPlaylists().subscribe();
      } else {
        this.playlistsSubject.next([]);
      }
    });
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
  }

  getCurrentPlaylists(): Playlist[] {
    return this.playlistsSubject.value;
  }

  fetchPlaylists(): Observable<Playlist[]> {
    return this.http.get<Playlist[]>(this.apiUrl, { headers: this.getHeaders() }).pipe(
      tap(data => this.playlistsSubject.next(data))
    );
  }

  createPlaylist(title: string): Observable<Playlist> {
    return this.http.post<Playlist>(this.apiUrl, `"${title}"`, {
      headers: this.getHeaders().set('Content-Type', 'application/json')
    }).pipe(
      tap(() => this.fetchPlaylists().subscribe())
    );
  }

  addTrackToPlaylist(playlistId: number, trackId: number): Observable<Playlist> {
    return this.http.post<Playlist>(`${this.apiUrl}/${playlistId}/tracks`, trackId, {
      headers: this.getHeaders().set('Content-Type', 'application/json')
    }).pipe(
      tap(() => this.fetchPlaylists().subscribe())
    );
  }
}
