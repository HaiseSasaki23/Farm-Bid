
using FarmBid.Api.Data;
using FarmBid.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FarmBid.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CropController : ControllerBase
{
    private readonly FarmBidDbContext _context;

    public CropController(FarmBidDbContext context)
    {
        _context = context;
    }

    // GET: api/Crop
    [HttpGet]
    public async Task<IActionResult> GetAllCrops()
    {
        var crops = await _context.Crops
            .AsNoTracking()
            .Where(c => !c.IsArchived && !c.Category!.IsArchived)
            .OrderBy(c => c.CropName)
            .ToListAsync();

        return Ok(crops);
    }

    // GET: api/Crop/catalog
    [HttpGet("catalog")]
    public async Task<IActionResult> GetCatalog()
    {
        var categories = await _context.CropCategories
            .AsNoTracking()
            .Where(c => !c.IsArchived)
            .OrderBy(c => c.CategoryName)
            .Select(c => new
            {
                c.Id,
                c.CategoryName,
                Crops = c.Crops
                    .OrderBy(x => x.CropName)
                    .Where(x => !x.IsArchived)
                    .Select(x => new { x.Id, x.CropName })
                    .ToList()
            })
            .ToListAsync();

        return Ok(categories);
    }

    // GET: api/Crop/1
    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetCropById(long id)
    {
        var crop = await _context.Crops.FindAsync(id);

        if (crop == null)
        {
            return NotFound(new
            {
                message = "Crop not found."
            });
        }

        return Ok(crop);
    }

    // POST: api/Crop
    [HttpPost]
    public async Task<IActionResult> CreateCrop([FromBody] Crop request)
    {
        if (string.IsNullOrWhiteSpace(request.CropName))
        {
            return BadRequest(new
            {
                message = "Crop name is required."
            });
        }

        if (request.CategoryId <= 0)
        {
            return BadRequest(new
            {
                message = "A valid category ID is required."
            });
        }

        var categoryExists = await _context.CropCategories
            .AnyAsync(c => c.Id == request.CategoryId);

        if (!categoryExists)
        {
            return BadRequest(new
            {
                message = "The selected crop category does not exist."
            });
        }

        var cropName = request.CropName.Trim();

        var exists = await _context.Crops
            .AnyAsync(c => c.CropName.ToLower() == cropName.ToLower());

        if (exists)
        {
            return Conflict(new
            {
                message = "Crop already exists."
            });
        }

        var crop = new Crop
        {
            CategoryId = request.CategoryId,
            CropName = cropName,
            Description = request.Description?.Trim() ?? string.Empty
        };

        _context.Crops.Add(crop);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetCropById),
            new { id = crop.Id },
            crop
        );
    }

    // PUT: api/Crop/1
    [HttpPut("{id:long}")]
    public async Task<IActionResult> UpdateCrop(
        long id,
        [FromBody] Crop request)
    {
        var crop = await _context.Crops.FindAsync(id);

        if (crop == null)
        {
            return NotFound(new
            {
                message = "Crop not found."
            });
        }

        if (string.IsNullOrWhiteSpace(request.CropName))
        {
            return BadRequest(new
            {
                message = "Crop name is required."
            });
        }

        if (request.CategoryId <= 0)
        {
            return BadRequest(new
            {
                message = "A valid category ID is required."
            });
        }

        var categoryExists = await _context.CropCategories
            .AnyAsync(c => c.Id == request.CategoryId);

        if (!categoryExists)
        {
            return BadRequest(new
            {
                message = "The selected crop category does not exist."
            });
        }

        var cropName = request.CropName.Trim();

        var exists = await _context.Crops.AnyAsync(c =>
            c.Id != id &&
            c.CropName.ToLower() == cropName.ToLower());

        if (exists)
        {
            return Conflict(new
            {
                message = "Another crop already uses that name."
            });
        }

        crop.CategoryId = request.CategoryId;
        crop.CropName = cropName;
        crop.Description = request.Description?.Trim() ?? string.Empty;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Crop updated successfully.",
            crop
        });
    }

    // DELETE: api/Crop/1
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> DeleteCrop(long id)
    {
        var crop = await _context.Crops.FindAsync(id);

        if (crop == null)
        {
            return NotFound(new
            {
                message = "Crop not found."
            });
        }

        _context.Crops.Remove(crop);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            return Conflict(new
            {
                message = "Cannot delete this crop because it is being used by a harvest listing."
            });
        }

        return Ok(new
        {
            message = "Crop deleted successfully."
        });
    }
}
