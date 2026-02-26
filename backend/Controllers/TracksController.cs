using backend.Data;
using backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Net.Http.Headers;

namespace backend.Controllers;

[Route("api/[controller]")]
[ApiController]
public class TracksController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _env;

    public TracksController(AppDbContext context, IWebHostEnvironment env)
    {
        _context = context;
        _env = env;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Track>>> GetTracks()
    {
        return await _context.Tracks.ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Track>> GetTrack(int id)
    {
        var track = await _context.Tracks.FindAsync(id);

        if (track == null)
        {
            return NotFound();
        }

        return track;
    }

    // Endpoint to stream the audio file
    [HttpGet("{id}/stream")]
    public async Task<IActionResult> StreamTrack(int id)
    {
        var track = await _context.Tracks.FindAsync(id);
        if (track == null || string.IsNullOrEmpty(track.AudioFilePath))
        {
            return NotFound("Track or audio file not found.");
        }

        var filePath = Path.Combine(_env.WebRootPath, track.AudioFilePath.TrimStart('/'));
        
        if (!System.IO.File.Exists(filePath))
        {
            return NotFound("File not found on disk.");
        }

        return PhysicalFile(filePath, "audio/mpeg", enableRangeProcessing: true);
    }

    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<Track>>> SearchTracks([FromQuery] string query)
    {
        if (string.IsNullOrWhiteSpace(query))
        {
            return await _context.Tracks.Include(t => t.Artist).Take(20).ToListAsync();
        }

        return await _context.Tracks
            .Include(t => t.Artist)
            .Where(t => t.Title.Contains(query) || (t.Artist != null && t.Artist.Name.Contains(query)))
            .Take(20)
            .ToListAsync();
    }

    [Authorize]
    [HttpPost("upload")]
    [RequestSizeLimit(50_000_000)] // ~50MB limit
    public async Task<ActionResult<Track>> UploadTrack([FromForm] TrackUploadDto dto)
    {
        if (dto.AudioFile == null || dto.AudioFile.Length == 0)
        {
            return BadRequest("Audio file is required.");
        }

        var uploadsFolder = Path.Combine(_env.WebRootPath, "uploads", "audio");
        if (!Directory.Exists(uploadsFolder))
            Directory.CreateDirectory(uploadsFolder);

        var uniqueFileName = Guid.NewGuid().ToString() + "_" + dto.AudioFile.FileName;
        var filePath = Path.Combine(uploadsFolder, uniqueFileName);

        using (var fileStream = new FileStream(filePath, FileMode.Create))
        {
            await dto.AudioFile.CopyToAsync(fileStream);
        }

        string audioPathUrl = $"/uploads/audio/{uniqueFileName}";
        string coverPathUrl = string.Empty;

        if (dto.CoverImage != null && dto.CoverImage.Length > 0)
        {
            var coverFolder = Path.Combine(_env.WebRootPath, "uploads", "covers");
            if (!Directory.Exists(coverFolder))
                Directory.CreateDirectory(coverFolder);

            var coverFileName = Guid.NewGuid().ToString() + "_" + dto.CoverImage.FileName;
            var coverFilePath = Path.Combine(coverFolder, coverFileName);

            using (var fileStream = new FileStream(coverFilePath, FileMode.Create))
            {
                await dto.CoverImage.CopyToAsync(fileStream);
            }
            coverPathUrl = $"/uploads/covers/{coverFileName}";
        }

        var track = new Track
        {
            Title = dto.Title,
            AudioFilePath = audioPathUrl,
            CoverImagePath = coverPathUrl
        };

        _context.Tracks.Add(track);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetTrack), new { id = track.Id }, track);
    }
}
