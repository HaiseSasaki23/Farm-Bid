using System.Security.Claims;
using FarmBid.Api.Data;
using FarmBid.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FarmBid.Api.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly FarmBidDbContext _db;
    public AdminController(FarmBidDbContext db) => _db = db;

    [HttpGet("overview")]
    public async Task<IActionResult> Overview()
    {
        return Ok(new {
            users = await _db.Users.CountAsync(),
            activeUsers = await _db.Users.CountAsync(u => u.AccountStatus == AccountStatus.Active),
            listings = await _db.HarvestingListings.CountAsync(),
            activeListings = await _db.HarvestingListings.CountAsync(l => l.Status == "Active"),
            bids = await _db.Bids.CountAsync(),
            completedTransactions = await _db.Transactions.CountAsync(t => t.TransactionStatus == "Completed"),
            recentUsers = await _db.Users.AsNoTracking().OrderByDescending(u => u.CreatedAt).Take(5).Select(u => new { id = u.Id, name = u.FullName, email = u.Email, role = u.Role.ToString(), status = u.AccountStatus.ToString(), createdAt = u.CreatedAt }).ToListAsync()
        });
    }

    [HttpGet("users")]
    public async Task<IActionResult> Users() => Ok(await _db.Users.AsNoTracking().OrderByDescending(u => u.CreatedAt).Select(u => new { id = u.Id, name = u.FullName, email = u.Email, role = u.Role.ToString(), status = u.AccountStatus.ToString(), createdAt = u.CreatedAt }).ToListAsync());

    [HttpPut("users/{id:long}/deactivate")]
    public async Task<IActionResult> Deactivate(long id)
    {
        var current = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (long.TryParse(current, out var currentId) && currentId == id) return BadRequest(new { message = "You cannot deactivate your own admin account." });
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "User not found." });
        user.AccountStatus = AccountStatus.Disabled;
        await _db.SaveChangesAsync();
        return Ok(new { message = "User deactivated." });
    }

    [HttpGet("categories")]
    public async Task<IActionResult> Categories() => Ok(await _db.CropCategories.AsNoTracking().OrderBy(c => c.CategoryName).Select(c => new { id = c.Id, name = c.CategoryName, archived = c.IsArchived, crops = c.Crops.OrderBy(x => x.CropName).Select(x => new { id = x.Id, name = x.CropName, archived = x.IsArchived }).ToList() }).ToListAsync());

    [HttpPost("categories")]
    public async Task<IActionResult> AddCategory([FromBody] NameRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name)) return BadRequest(new { message = "Category name is required." });
        if (await _db.CropCategories.AnyAsync(c => c.CategoryName.ToLower() == request.Name.Trim().ToLower())) return Conflict(new { message = "Category already exists." });
        var category = new CropCategory { CategoryName = request.Name.Trim() };
        _db.CropCategories.Add(category); await _db.SaveChangesAsync(); return Ok(category);
    }

    [HttpPost("categories/{categoryId:long}/crops")]
    public async Task<IActionResult> AddCrop(long categoryId, [FromBody] NameRequest request)
    {
        if (!await _db.CropCategories.AnyAsync(c => c.Id == categoryId && !c.IsArchived)) return NotFound(new { message = "Category not found." });
        if (string.IsNullOrWhiteSpace(request.Name)) return BadRequest(new { message = "Crop name is required." });
        if (await _db.Crops.AnyAsync(c => c.CropName.ToLower() == request.Name.Trim().ToLower())) return Conflict(new { message = "Crop already exists." });
        var crop = new Crop { CategoryId = categoryId, CropName = request.Name.Trim() }; _db.Crops.Add(crop); await _db.SaveChangesAsync(); return Ok(crop);
    }

    [HttpPut("categories/{id:long}/archive")]
    public async Task<IActionResult> ArchiveCategory(long id) { var c = await _db.CropCategories.FindAsync(id); if (c == null) return NotFound(); c.IsArchived = true; foreach (var crop in await _db.Crops.Where(x => x.CategoryId == id).ToListAsync()) crop.IsArchived = true; await _db.SaveChangesAsync(); return Ok(); }

    [HttpPut("crops/{id:long}/archive")]
    public async Task<IActionResult> ArchiveCrop(long id) { var c = await _db.Crops.FindAsync(id); if (c == null) return NotFound(); c.IsArchived = true; await _db.SaveChangesAsync(); return Ok(); }

    public record NameRequest(string Name);
}
