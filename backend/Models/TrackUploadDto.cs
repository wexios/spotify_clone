namespace backend.Models;

public class TrackUploadDto
{
    public string Title { get; set; } = string.Empty;
    public IFormFile AudioFile { get; set; } = null!;
    public IFormFile? CoverImage { get; set; }
}
