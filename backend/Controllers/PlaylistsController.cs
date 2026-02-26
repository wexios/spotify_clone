using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using backend.Data;
using backend.Models;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class PlaylistsController : ControllerBase
{
    private readonly AppDbContext _context;

    public PlaylistsController(AppDbContext context)
    {
        _context = context;
    }

    private int GetCurrentUserId()
    {
        var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(idClaim, out int id) ? id : 0;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Playlist>>> GetPlaylists()
    {
        var userId = GetCurrentUserId();
        return await _context.Playlists
            .Include(p => p.Tracks)
            .Where(p => p.UserId == userId)
            .ToListAsync();
    }

    [HttpPost]
    public async Task<ActionResult<Playlist>> CreatePlaylist([FromBody] string title)
    {
        var userId = GetCurrentUserId();
        var playlist = new Playlist { Title = title, UserId = userId };
        _context.Playlists.Add(playlist);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetPlaylists), new { id = playlist.Id }, playlist);
    }

    [HttpPost("{id}/tracks")]
    public async Task<IActionResult> AddTrackToPlaylist(int id, [FromBody] int trackId)
    {
        var userId = GetCurrentUserId();
        var playlist = await _context.Playlists
            .Include(p => p.Tracks)
            .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

        if (playlist == null) return NotFound("Playlist not found.");

        var track = await _context.Tracks.FindAsync(trackId);
        if (track == null) return NotFound("Track not found.");

        if (!playlist.Tracks.Any(t => t.Id == trackId))
        {
            playlist.Tracks.Add(track);
            await _context.SaveChangesAsync();
        }

        return Ok(playlist);
    }
}
