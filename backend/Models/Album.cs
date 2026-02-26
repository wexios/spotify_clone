using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

public class Artist
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public ICollection<Track> Tracks { get; set; } = new List<Track>();
    public ICollection<Album> Albums { get; set; } = new List<Album>();
}

public class Album
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    public int ArtistId { get; set; }
    [ForeignKey("ArtistId")]
    public Artist? Artist { get; set; }

    public ICollection<Track> Tracks { get; set; } = new List<Track>();
}
