using Microsoft.EntityFrameworkCore;
using KovanBoard.Api.Models;

namespace KovanBoard.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<BoardTask> Tasks => Set<BoardTask>();
    public DbSet<Category> Categories => Set<Category>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Category>().HasData(
            new Category { Id = 1, Name = "Backend", Color = "#6366f1", Icon = "server" },
            new Category { Id = 2, Name = "Frontend", Color = "#06b6d4", Icon = "layout" },
            new Category { Id = 3, Name = "DevOps", Color = "#f59e0b", Icon = "settings" },
            new Category { Id = 4, Name = "Bug Fix", Color = "#ef4444", Icon = "bug" },
            new Category { Id = 5, Name = "Feature", Color = "#22c55e", Icon = "sparkles" }
        );

        modelBuilder.Entity<BoardTask>().HasData(
            new BoardTask { Id = 1, Title = "API Authentication Kurulumu", Description = "JWT tabanlı kimlik doğrulama sistemi kurulacak", Status = Models.TaskStatus.Done, Priority = TaskPriority.High, AssignedTo = "Mehmet", Tag = "security", CategoryId = 1, CreatedAt = DateTime.UtcNow.AddDays(-10), CompletedAt = DateTime.UtcNow.AddDays(-2) },
            new BoardTask { Id = 2, Title = "Dashboard UI Tasarımı", Description = "Ana sayfa dashboard bileşenlerini oluştur", Status = Models.TaskStatus.InProgress, Priority = TaskPriority.High, AssignedTo = "Ali", Tag = "ui", CategoryId = 2, CreatedAt = DateTime.UtcNow.AddDays(-5) },
            new BoardTask { Id = 3, Title = "CI/CD Pipeline", Description = "GitHub Actions ile otomatik dağıtım pipeline'ı", Status = Models.TaskStatus.Todo, Priority = TaskPriority.Medium, AssignedTo = "Veli", Tag = "automation", CategoryId = 3, CreatedAt = DateTime.UtcNow.AddDays(-3) },
            new BoardTask { Id = 4, Title = "Login Sayfası Hatası", Description = "Yanlış şifre sonrası form temizlenmiyor", Status = Models.TaskStatus.Review, Priority = TaskPriority.Critical, AssignedTo = "Mehmet", Tag = "auth", CategoryId = 4, CreatedAt = DateTime.UtcNow.AddDays(-1) },
            new BoardTask { Id = 5, Title = "Bildirim Sistemi", Description = "Gerçek zamanlı bildirim altyapısı", Status = Models.TaskStatus.Todo, Priority = TaskPriority.Low, Tag = "notification", CategoryId = 5, CreatedAt = DateTime.UtcNow.AddDays(-7) },
            new BoardTask { Id = 6, Title = "Veritabanı Optimizasyonu", Description = "Sorgu performanslarını iyileştir", Status = Models.TaskStatus.InProgress, Priority = TaskPriority.Medium, AssignedTo = "Ali", Tag = "performance", CategoryId = 1, CreatedAt = DateTime.UtcNow.AddDays(-4) },
            new BoardTask { Id = 7, Title = "Responsive Tasarım", Description = "Mobil uyumluluk düzenlemeleri", Status = Models.TaskStatus.Todo, Priority = TaskPriority.Medium, AssignedTo = "Veli", Tag = "ui", CategoryId = 2, CreatedAt = DateTime.UtcNow.AddDays(-2) },
            new BoardTask { Id = 8, Title = "API Rate Limiting", Description = "İstek sınırlama mekanizması ekle", Status = Models.TaskStatus.Done, Priority = TaskPriority.High, AssignedTo = "Mehmet", Tag = "security", CategoryId = 1, CreatedAt = DateTime.UtcNow.AddDays(-15), CompletedAt = DateTime.UtcNow.AddDays(-8) }
        );
    }
}
