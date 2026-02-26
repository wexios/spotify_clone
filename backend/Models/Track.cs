using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

public class Track
{
    [Key]
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    public string AudioFilePath { get; set; } = string.Empty;
    public string CoverImagePath { get; set; } = string.Empty;

    public int DurationMs { get; set; }

    public int? AlbumId { get; set; }
    [ForeignKey("AlbumId")]
    public Album? Album { get; set; }

    public int? ArtistId { get; set; }
    [ForeignKey("ArtistId")]
    public Artist? Artist { get; set; }

    public ICollection<Playlist> Playlists { get; set; } = new List<Playlist>();
}
