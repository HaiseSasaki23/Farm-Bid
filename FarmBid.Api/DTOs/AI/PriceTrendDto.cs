
namespace FarmBid.Api.DTOs.AI;

public class PriceTrendDto
{
    public long CategoryId { get; set; }

    public string CategoryName { get; set; } = string.Empty;

    public string CropName { get; set; } = string.Empty;

    public DateTime Date { get; set; }

    public decimal AverageStartingPrice { get; set; }

    public decimal LowestStartingPrice { get; set; }

    public decimal HighestStartingPrice { get; set; }

    public int TotalListings { get; set; }
}
