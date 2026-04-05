namespace KovanBoard.Api.Models;

public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Color { get; set; } = "#6366f1";
    public string Icon { get; set; } = "folder";
    public ICollection<BoardTask> Tasks { get; set; } = new List<BoardTask>();
}
