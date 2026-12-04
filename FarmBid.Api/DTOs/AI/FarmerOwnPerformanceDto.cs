namespace FarmBid.Api.DTOs.AI;

/// <summary>Performance details visible only to the authenticated farmer.</summary>
public sealed class FarmerOwnPerformanceDto
{
    public int TotalListings { get; init; }
    public int ActiveListings { get; init; }
    public decimal TotalQuantityListedKg { get; init; }
    public int TotalBidsReceived { get; init; }
    public int CompletedTransactions { get; init; }
    public decimal TotalSalesValue { get; init; }
}
