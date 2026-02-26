import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrackService, Track } from '../../services/track.service';
import { AudioService } from '../../services/audio.service';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './home.component.html',
    styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
    private trackService = inject(TrackService);
    private audioService = inject(AudioService);

    tracks: Track[] = [];

    ngOnInit() {
        this.trackService.getTracks().subscribe({
            next: (data) => this.tracks = data,
            error: (err) => console.error("Error loading tracks", err)
        });
    }

    playTrack(track: Track) {
        const streamUrl = this.trackService.getStreamUrl(track.id);
        this.audioService.playStream(streamUrl, track);
    }
}
