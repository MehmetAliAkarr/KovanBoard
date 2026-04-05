using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KovanBoard.Api.Data;
using KovanBoard.Api.DTOs;

namespace KovanBoard.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _db;

    public DashboardController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<DashboardDto>> GetDashboard()
    {
        var tasks = await _db.Tasks.Include(t => t.Category).ToListAsync();
        var categories = await _db.Categories.Include(c => c.Tasks).ToListAsync();

        var dashboard = new DashboardDto(
            TotalTasks: tasks.Count,
            TodoCount: tasks.Count(t => t.Status == Models.TaskStatus.Todo),
            InProgressCount: tasks.Count(t => t.Status == Models.TaskStatus.InProgress),
            ReviewCount: tasks.Count(t => t.Status == Models.TaskStatus.Review),
            DoneCount: tasks.Count(t => t.Status == Models.TaskStatus.Done),
            CriticalCount: tasks.Count(t => t.Priority == Models.TaskPriority.Critical),
            OverdueCount: tasks.Count(t => t.DueDate.HasValue && t.DueDate < DateTime.UtcNow && t.Status != Models.TaskStatus.Done),
            CategorySummaries: categories.Select(c => new CategorySummaryDto(
                c.Id, c.Name, c.Color, c.Icon, c.Tasks.Count
            )),
            RecentTasks: tasks.OrderByDescending(t => t.CreatedAt).Take(5).Select(t => new TaskDto(
                t.Id, t.Title, t.Description,
                t.Status.ToString(), t.Priority.ToString(),
                t.AssignedTo, t.Tag, t.CreatedAt, t.DueDate, t.CompletedAt,
                t.CategoryId, t.Category.Name, t.Category.Color
            ))
        );

        return Ok(dashboard);
    }
}
