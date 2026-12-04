namespace FarmBid.Api.DTOs.AI;

public class GenerateMarketReportRequest
{
    public bool IsOverall { get; set; } = true;
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
}
