using KovanBoard.Api.Models;

namespace KovanBoard.Api.DTOs;

public record CreateTaskDto(
    string Title,
    string? Description,
    TaskPriority Priority,
    string? AssignedTo,
    string? Tag,
    DateTime? DueDate,
    int CategoryId
);

public record UpdateTaskDto(
    string? Title,
    string? Description,
    Models.TaskStatus? Status,
    TaskPriority? Priority,
    string? AssignedTo,
    string? Tag,
    DateTime? DueDate,
    int? CategoryId
);

public record TaskDto(
    int Id,
    string Title,
    string? Description,
    string Status,
    string Priority,
    string? AssignedTo,
    string? Tag,
    DateTime CreatedAt,
    DateTime? DueDate,
    DateTime? CompletedAt,
    int CategoryId,
    string CategoryName,
    string CategoryColor
);

public record DashboardDto(
    int TotalTasks,
    int TodoCount,
    int InProgressCount,
    int ReviewCount,
    int DoneCount,
    int CriticalCount,
    int OverdueCount,
    IEnumerable<CategorySummaryDto> CategorySummaries,
    IEnumerable<TaskDto> RecentTasks
);

public record CategorySummaryDto(
    int Id,
    string Name,
    string Color,
    string Icon,
    int TaskCount
);

public record CreateCategoryDto(string Name, string Color, string Icon);
