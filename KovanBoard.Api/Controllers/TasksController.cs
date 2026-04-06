using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KovanBoard.Api.Data;
using KovanBoard.Api.DTOs;
using KovanBoard.Api.Models;

namespace KovanBoard.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly AppDbContext _db;

    public TasksController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TaskDto>>> GetAll(
        [FromQuery] string? status,
        [FromQuery] string? priority,
        [FromQuery] int? categoryId,
        [FromQuery] string? search,
        [FromQuery] string? dueDate)
    {
        var query = _db.Tasks.Include(t => t.Category).AsQueryable();

        if (!string.IsNullOrEmpty(status) && Enum.TryParse<Models.TaskStatus>(status, true, out var s))
            query = query.Where(t => t.Status == s);

        if (!string.IsNullOrEmpty(priority) && Enum.TryParse<TaskPriority>(priority, true, out var p))
            query = query.Where(t => t.Priority == p);

        if (categoryId.HasValue)
            query = query.Where(t => t.CategoryId == categoryId.Value);

        if (!string.IsNullOrEmpty(search))
            query = query.Where(t => t.Title.Contains(search) || (t.Description != null && t.Description.Contains(search)));

        if (!string.IsNullOrEmpty(dueDate))
        {
            var today = DateTime.UtcNow.Date;
            query = dueDate.ToLower() switch
            {
                "today" => query.Where(t => t.DueDate.HasValue && t.DueDate.Value.Date == today),
                "thisweek" => query.Where(t => t.DueDate.HasValue && t.DueDate.Value.Date >= today && t.DueDate.Value.Date <= today.AddDays(7)),
                "overdue" => query.Where(t => t.DueDate.HasValue && t.DueDate.Value.Date < today && t.Status != Models.TaskStatus.Done),
                _ => query
            };
        }

        var tasks = await query.OrderByDescending(t => t.CreatedAt).ToListAsync();
        return Ok(tasks.Select(MapToDto));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TaskDto>> GetById(int id)
    {
        var task = await _db.Tasks.Include(t => t.Category).FirstOrDefaultAsync(t => t.Id == id);
        if (task is null) return NotFound();
        return Ok(MapToDto(task));
    }

    [HttpPost]
    public async Task<ActionResult<TaskDto>> Create(CreateTaskDto dto)
    {
        var category = await _db.Categories.FindAsync(dto.CategoryId);
        if (category is null) return BadRequest("Invalid category");

        var task = new BoardTask
        {
            Title = dto.Title,
            Description = dto.Description,
            Priority = dto.Priority,
            AssignedTo = dto.AssignedTo,
            Tag = dto.Tag,
            DueDate = dto.DueDate,
            CategoryId = dto.CategoryId
        };

        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();

        task.Category = category;
        return CreatedAtAction(nameof(GetById), new { id = task.Id }, MapToDto(task));
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<TaskDto>> Update(int id, UpdateTaskDto dto)
    {
        var task = await _db.Tasks.Include(t => t.Category).FirstOrDefaultAsync(t => t.Id == id);
        if (task is null) return NotFound();

        if (dto.Title is not null) task.Title = dto.Title;
        if (dto.Description is not null) task.Description = dto.Description;
        if (dto.Status.HasValue)
        {
            task.Status = dto.Status.Value;
            if (dto.Status.Value == Models.TaskStatus.Done)
                task.CompletedAt = DateTime.UtcNow;
        }
        if (dto.Priority.HasValue) task.Priority = dto.Priority.Value;
        if (dto.AssignedTo is not null) task.AssignedTo = dto.AssignedTo;
        if (dto.Tag is not null) task.Tag = dto.Tag;
        if (dto.DueDate.HasValue) task.DueDate = dto.DueDate.Value;
        if (dto.CategoryId.HasValue)
        {
            var cat = await _db.Categories.FindAsync(dto.CategoryId.Value);
            if (cat is null) return BadRequest("Invalid category");
            task.CategoryId = dto.CategoryId.Value;
            task.Category = cat;
        }

        await _db.SaveChangesAsync();
        return Ok(MapToDto(task));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var task = await _db.Tasks.FindAsync(id);
        if (task is null) return NotFound();

        _db.Tasks.Remove(task);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPatch("{id}/status")]
    public async Task<ActionResult<TaskDto>> UpdateStatus(int id, [FromBody] string status)
    {
        var task = await _db.Tasks.Include(t => t.Category).FirstOrDefaultAsync(t => t.Id == id);
        if (task is null) return NotFound();

        if (!Enum.TryParse<Models.TaskStatus>(status, true, out var newStatus))
            return BadRequest("Invalid status");

        task.Status = newStatus;
        if (newStatus == Models.TaskStatus.Done)
            task.CompletedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(MapToDto(task));
    }

    private static TaskDto MapToDto(BoardTask t) => new(
        t.Id, t.Title, t.Description,
        t.Status.ToString(), t.Priority.ToString(),
        t.AssignedTo, t.Tag, t.CreatedAt, t.DueDate, t.CompletedAt,
        t.CategoryId, t.Category.Name, t.Category.Color
    );
}
