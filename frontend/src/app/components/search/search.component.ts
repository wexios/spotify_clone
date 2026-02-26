import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap, startWith } from 'rxjs/operators';
import { TrackService, Track } from '../../services/track.service';
import { AudioService } from '../../services/audio.service';
import { PlaylistService } from '../../services/playlist';
import { of } from 'rxjs';

@Component({
    selector: 'app-search',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './search.component.html',
    styleUrl: './search.component.css'
})
export class SearchComponent implements OnInit {
    private trackService = inject(TrackService);
    private audioService = inject(AudioService);
    private playlistService = inject(PlaylistService);

    searchControl = new FormControl('');
    searchResults: Track[] = [];

    ngOnInit() {
        this.searchControl.valueChanges.pipe(
            startWith(''),
            debounceTime(300),
            distinctUntilChanged(),
            switchMap(query => {
                return this.trackService.searchTracks(query || '');
            })
        ).subscribe({
            next: (results) => this.searchResults = results,
            error: (err) => console.error("Error searching tracks", err)
        });
    }

    playTrack(track: Track) {
        const streamUrl = this.trackService.getStreamUrl(track.id);
        this.audioService.playStream(streamUrl, track);
    }

    addToPlaylist(track: Track, event: Event) {
        event.stopPropagation();
        const playlists = this.playlistService.getCurrentPlaylists();
        if (playlists.length === 0) {
            alert("Create a playlist first from the sidebar library!");
            return;
        }

        const names = playlists.map((p, i) => `${i + 1}: ${p.title}`).join('\n');
        const indexStr = prompt(`Enter the number of the playlist to add this track to:\n${names}`);

        if (indexStr) {
            const idx = parseInt(indexStr) - 1;
            if (playlists[idx]) {
                this.playlistService.addTrackToPlaylist(playlists[idx].id, track.id).subscribe({
                    next: () => alert('Track added successfully!'),
                    error: (err) => alert('Failed to add track: ' + JSON.stringify(err))
                });
            }
        }
    }
}
