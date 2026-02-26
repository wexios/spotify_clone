import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AudioService, DefaultAudioState } from '../../services/audio.service';
import { Track } from '../../services/track.service';

@Component({
    selector: 'app-bottom-player',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './bottom-player.component.html',
    styleUrl: './bottom-player.component.css'
})
export class BottomPlayerComponent implements OnInit {
    audioService = inject(AudioService);

    audioState!: DefaultAudioState;
    currentTrack: Track | null = null;

    ngOnInit() {
        this.audioService.stateChange$.subscribe(state => {
            this.audioState = state;
        });

        this.audioService.currentTrack$.subscribe(track => {
            this.currentTrack = track;
        });
    }

    play() {
        this.audioService.play();
    }

    pause() {
        this.audioService.pause();
    }

    get progressBarWidth(): string {
        if (!this.audioState || this.audioState.duration === 0) return '0%';
        return (this.audioState.currentTime / this.audioState.duration) * 100 + '%';
    }
}
