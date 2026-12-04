
using FarmBid.Api.Data;
using FarmBid.Api.DTOs.AI;
using Microsoft.EntityFrameworkCore;

namespace FarmBid.Api.Repositories.AI;

public class StatisticsRepository
{
    private readonly FarmBidDbContext _context;

    public StatisticsRepository(FarmBidDbContext context)
    {
        _context = context;
    }

    public async Task<MarketOverviewDto> GetMarketOverviewAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        var listings = _context.HarvestingListings.AsNoTracking();
        if (startDate.HasValue) listings = listings.Where(l => l.CreatedAt >= startDate.Value);
        if (endDate.HasValue) listings = listings.Where(l => l.CreatedAt < endDate.Value.AddDays(1));

        var activeListings = await listings
            .Where(l => l.Status == "Active")
            .CountAsync();

        var totalListedQuantity = await listings
            .Where(l => l.Status == "Active")
            .SumAsync(l => (decimal?)l.Quantity) ?? 0m;

        var bids = _context.Bids.AsNoTracking();
        if (startDate.HasValue) bids = bids.Where(b => b.CreatedAt >= startDate.Value);
        if (endDate.HasValue) bids = bids.Where(b => b.CreatedAt < endDate.Value.AddDays(1));
        var totalBids = await bids
            .CountAsync();

        var completedTransactionsQuery = _context.Transactions.AsNoTracking()
            .Where(t => t.TransactionStatus == "Completed");
        if (startDate.HasValue) completedTransactionsQuery = completedTransactionsQuery.Where(t => t.CreatedAt >= startDate.Value);
        if (endDate.HasValue) completedTransactionsQuery = completedTransactionsQuery.Where(t => t.CreatedAt < endDate.Value.AddDays(1));

        var completedTransactions = await completedTransactionsQuery
            .CountAsync();

        var totalSalesValue = await completedTransactionsQuery
            .SumAsync(t => (decimal?)t.TotalAmount) ?? 0m;

        return new MarketOverviewDto
        {
            ActiveListings = activeListings,
            TotalListedQuantityKg = totalListedQuantity,
            TotalBids = totalBids,
            CompletedTransactions = completedTransactions,
            TotalSalesValue = totalSalesValue
        };
    }
    public async Task<List<CropPerformanceDto>> GetCropPerformanceAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        var listings = _context.HarvestingListings.AsNoTracking();
        if (startDate.HasValue) listings = listings.Where(l => l.CreatedAt >= startDate.Value);
        if (endDate.HasValue) listings = listings.Where(l => l.CreatedAt < endDate.Value.AddDays(1));
        var cropPerformance = await listings
            .GroupBy(l => new { l.Crop!.CategoryId, CategoryName = l.Crop.Category!.CategoryName, l.Crop.CropName })
            .Select(g => new CropPerformanceDto
            {
                CategoryId = g.Key.CategoryId,
                CategoryName = g.Key.CategoryName,
                CropName = g.Key.CropName,

                TotalListings = g.Count(),

                ActiveListings = g.Count(l => l.Status == "Active"),

                TotalQuantityListedKg = g.Sum(l => (decimal?)l.Quantity) ?? 0m,

                TotalBids = g.SelectMany(l => l.Bids).Count(),

                CompletedTransactions = g.SelectMany(l => l.Bids).Count(b => b.Transaction != null && b.Transaction.TransactionStatus == "Completed"),

                TotalSalesValue = g.SelectMany(l => l.Bids).Where(b => b.Transaction != null && b.Transaction.TransactionStatus == "Completed").Sum(b => (decimal?)b.Transaction!.TotalAmount) ?? 0m
            })
            .ToListAsync();

        return cropPerformance
            .OrderByDescending(c => c.TotalSalesValue)
            .ToList();
    }

    public async Task<List<PriceTrendDto>> GetPriceTrendsAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        var listings = _context.HarvestingListings.AsNoTracking();
        if (startDate.HasValue) listings = listings.Where(l => l.CreatedAt >= startDate.Value);
        if (endDate.HasValue) listings = listings.Where(l => l.CreatedAt < endDate.Value.AddDays(1));
        var priceTrends = await listings
            .GroupBy(l => new
            {
                l.Crop!.CategoryId,
                CategoryName = l.Crop.Category!.CategoryName,
                l.Crop!.CropName,
                Date = l.CreatedAt.Date
            })
            .Select(g => new PriceTrendDto
            {
                CategoryId = g.Key.CategoryId,
                CategoryName = g.Key.CategoryName,
                CropName = g.Key.CropName,
                Date = g.Key.Date,

                AverageStartingPrice = g.Average(l => l.StartingPrice),

                LowestStartingPrice = g.Min(l => l.StartingPrice),

                HighestStartingPrice = g.Max(l => l.StartingPrice),

                TotalListings = g.Count()
            })
            .OrderBy(t => t.Date)
            .ThenBy(t => t.CropName)
            .ToListAsync();

        return priceTrends;
    }

    public async Task<List<FarmerPerformanceDto>> GetFarmerPerformanceAsync()
    {
        var farmerPerformance = await _context.HarvestingListings
            .AsNoTracking()
            .GroupBy(l => l.FarmerId)
            .Select(g => new FarmerPerformanceDto
            {
                TotalListings = g.Count(),

                ActiveListings = g.Count(l => l.Status == "Active"),

                TotalQuantityListedKg =
                    g.Sum(l => l.Quantity),

                TotalBidsReceived = g
                    .SelectMany(l => l.Bids)
                    .Count(),

                CompletedTransactions = g
                    .SelectMany(l => l.Bids)
                    .Count(b =>
                        b.Transaction != null &&
                        b.Transaction.TransactionStatus == "Completed"),

                TotalSalesValue = g
                    .SelectMany(l => l.Bids)
                    .Where(b =>
                        b.Transaction != null &&
                        b.Transaction.TransactionStatus == "Completed")
                    .Sum(b => (decimal?)b.Transaction!.TotalAmount) ?? 0m
            })
            .OrderByDescending(f => f.TotalSalesValue)
            .ToListAsync();

        return farmerPerformance;
    }

    public async Task<FarmerOwnPerformanceDto> GetOwnFarmerPerformanceAsync(long farmerId)
    {
        var performance = await _context.HarvestingListings
            .AsNoTracking()
            .Where(l => l.FarmerId == farmerId)
            .GroupBy(l => l.FarmerId)
            .Select(g => new FarmerOwnPerformanceDto
            {
                TotalListings = g.Count(),
                ActiveListings = g.Count(l => l.Status == "Active"),
                TotalQuantityListedKg = g.Sum(l => l.Quantity),
                TotalBidsReceived = g.SelectMany(l => l.Bids).Count(),
                CompletedTransactions = g.SelectMany(l => l.Bids)
                    .Count(b => b.Transaction != null && b.Transaction.TransactionStatus == "Completed"),
                TotalSalesValue = g.SelectMany(l => l.Bids)
                    .Where(b => b.Transaction != null && b.Transaction.TransactionStatus == "Completed")
                    .Sum(b => (decimal?)b.Transaction!.TotalAmount) ?? 0m
            })
            .SingleOrDefaultAsync();

        return performance ?? new FarmerOwnPerformanceDto();
    }
}
