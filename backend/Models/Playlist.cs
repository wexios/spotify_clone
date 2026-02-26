using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

public class Playlist
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    public int UserId { get; set; }
    [ForeignKey("UserId")]
    public User? User { get; set; }

    public ICollection<Track> Tracks { get; set; } = new List<Track>();
}
