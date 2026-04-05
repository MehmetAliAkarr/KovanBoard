using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KovanBoard.Api.Data;
using KovanBoard.Api.DTOs;
using KovanBoard.Api.Models;

namespace KovanBoard.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly AppDbContext _db;

    public CategoriesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CategorySummaryDto>>> GetAll()
    {
        var categories = await _db.Categories.Include(c => c.Tasks).ToListAsync();
        return Ok(categories.Select(c => new CategorySummaryDto(
            c.Id, c.Name, c.Color, c.Icon, c.Tasks.Count
        )));
    }

    [HttpPost]
    public async Task<ActionResult<CategorySummaryDto>> Create(CreateCategoryDto dto)
    {
        var category = new Category
        {
            Name = dto.Name,
            Color = dto.Color,
            Icon = dto.Icon
        };

        _db.Categories.Add(category);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new CategorySummaryDto(
            category.Id, category.Name, category.Color, category.Icon, 0
        ));
    }
}
