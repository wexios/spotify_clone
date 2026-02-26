import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlaylistService, Playlist } from '../../services/playlist';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './sidebar.component.html',
    styleUrl: './sidebar.component.css',
})
export class SidebarComponent implements OnInit {
    private playlistService = inject(PlaylistService);
    playlists: Playlist[] = [];

    ngOnInit() {
        this.playlistService.playlists$.subscribe(data => {
            this.playlists = data;
        });
    }

    createPlaylist() {
        const title = prompt("Enter playlist name:");
        if (title && title.trim()) {
            this.playlistService.createPlaylist(title).subscribe();
        }
    }
}
