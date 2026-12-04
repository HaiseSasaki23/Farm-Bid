
using FarmBid.Api.DTOs.AI;
using FarmBid.Api.Repositories.AI;

namespace FarmBid.Api.Services.AI;

public class MarketInsightsService
{
    private readonly StatisticsRepository _statisticsRepository;

    public MarketInsightsService(
        StatisticsRepository statisticsRepository)
    {
        _statisticsRepository = statisticsRepository;
    }

    public async Task<MarketOverviewDto> GetMarketOverviewAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        return await _statisticsRepository.GetMarketOverviewAsync(startDate, endDate);
    }

    public async Task<List<CropPerformanceDto>> GetCropPerformanceAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        return await _statisticsRepository.GetCropPerformanceAsync(startDate, endDate);
    }

    public async Task<List<PriceTrendDto>> GetPriceTrendsAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        return await _statisticsRepository.GetPriceTrendsAsync(startDate, endDate);
    }

    public async Task<List<FarmerPerformanceDto>> GetFarmerPerformanceAsync()
    {
        return await _statisticsRepository.GetFarmerPerformanceAsync();
    }

    public async Task<FarmerOwnPerformanceDto> GetOwnFarmerPerformanceAsync(long farmerId)
    {
        return await _statisticsRepository.GetOwnFarmerPerformanceAsync(farmerId);
    }

}
