import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Track } from './track.service';

export interface DefaultAudioState {
    playing: boolean;
    readableCurrentTime: string;
    readableDuration: string;
    duration: number;
    currentTime: number;
    canplay: boolean;
    error: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class AudioService {
    private audioObj = new Audio();

    // States
    private defaultState: DefaultAudioState = {
        playing: false,
        readableCurrentTime: '0:00',
        readableDuration: '0:00',
        duration: 0,
        currentTime: 0,
        canplay: false,
        error: false,
    };

    private stateChange = new BehaviorSubject<DefaultAudioState>(this.defaultState);
    public stateChange$ = this.stateChange.asObservable();

    private currentTrackSubject = new BehaviorSubject<Track | null>(null);
    public currentTrack$ = this.currentTrackSubject.asObservable();

    constructor() {
        this.addEvents();
    }

    private addEvents() {
        this.audioObj.addEventListener('timeupdate', () => this.updateState());
        this.audioObj.addEventListener('playing', () => this.updateState({ playing: true }));
        this.audioObj.addEventListener('pause', () => this.updateState({ playing: false }));
        this.audioObj.addEventListener('canplay', () => this.updateState({ canplay: true }));
        this.audioObj.addEventListener('loadedmetadata', () => this.updateState({ duration: this.audioObj.duration }));
        this.audioObj.addEventListener('error', () => this.updateState({ error: true }));
        this.audioObj.addEventListener('ended', () => this.updateState({ playing: false, currentTime: 0 }));
    }

    private updateState(params = {}) {
        const currentState = this.stateChange.value;
        const newState = {
            ...currentState,
            ...params,
            currentTime: this.audioObj.currentTime,
            readableCurrentTime: this.formatTime(this.audioObj.currentTime),
            readableDuration: this.formatTime(this.audioObj.duration)
        };
        this.stateChange.next(newState);
    }

    playStream(url: string, track: Track) {
        this.stop();
        this.audioObj.src = url;
        this.audioObj.load();
        this.currentTrackSubject.next(track);
        this.play();
    }

    play() {
        this.audioObj.play();
    }

    pause() {
        this.audioObj.pause();
    }

    stop() {
        this.audioObj.pause();
        this.audioObj.currentTime = 0;
        this.updateState({ playing: false });
    }

    seekTo(seconds: number) {
        this.audioObj.currentTime = seconds;
    }

    setVolume(vol: number) {
        this.audioObj.volume = vol;
    }

    formatTime(time: number, format: string = 'm:ss') {
        if (!time || isNaN(time)) return '0:00';
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time - minutes * 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    }
}
