
using System.Text.Json;
using FarmBid.Api.Data;
using FarmBid.Api.DTOs.AI;
using FarmBid.Api.Models;
using FarmBid.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace FarmBid.Api.Services.AI;

public class AIReportService
{
    private readonly MarketInsightsService _marketInsightsService;
    private readonly GeminiService _geminiService;
    private readonly FarmBidDbContext _context;
    private readonly IConfiguration _configuration;

    public AIReportService(
        MarketInsightsService marketInsightsService,
        GeminiService geminiService,
        FarmBidDbContext context,
        IConfiguration configuration)
    {
        _marketInsightsService = marketInsightsService;
        _geminiService = geminiService;
        _context = context;
        _configuration = configuration;
    }

    public async Task<MarketReportDto> GenerateOverallReportAsync(
        long userId,
        bool isOverall = true,
        DateTime? requestedStartDate = null,
        DateTime? requestedEndDate = null,
        CancellationToken cancellationToken = default)
    {
        // Date-only values from the browser deserialize as Kind=Unspecified.
        // PostgreSQL timestamptz requires UTC values, so normalize them before
        // using them in EF queries and before persisting the report period.
        var startDate = requestedStartDate.HasValue
            ? DateTime.SpecifyKind(requestedStartDate.Value.Date, DateTimeKind.Utc)
            : (DateTime?)null;
        var endDate = requestedEndDate.HasValue
            ? DateTime.SpecifyKind(requestedEndDate.Value.Date, DateTimeKind.Utc)
            : (DateTime?)null;
        if (startDate.HasValue && endDate.HasValue && endDate < startDate)
            throw new ArgumentException("The report end date cannot be before the start date.");

        // 1. Retrieve the four existing statistics datasets.
        var overview = await _marketInsightsService
            .GetMarketOverviewAsync(startDate, endDate);

        var cropPerformance = await _marketInsightsService
            .GetCropPerformanceAsync(startDate, endDate);

        var priceTrends = await _marketInsightsService
            .GetPriceTrendsAsync(startDate, endDate);

        // 2. Organize only marketplace-level statistics into structured JSON.
        // Individual farmer performance is deliberately excluded from reports.
        var statisticsData = new
        {
            MarketOverview = overview,
            CropPerformance = cropPerformance,
            PriceTrends = priceTrends
        };

        var jsonOptions = new JsonSerializerOptions
        {
            WriteIndented = true
        };

        string statisticsJson = JsonSerializer.Serialize(
            statisticsData,
            jsonOptions);

        // 4. Prepare the Gemini prompt.
        string prompt = $"""
        You are FarmBid's agricultural marketplace market analyst.

        Analyze the following actual marketplace statistics and generate
        a comprehensive Overall Market Report.

        MARKETPLACE DATA:
        {statisticsJson}

        REPORT REQUIREMENTS:

        1. Executive Summary
        - Summarize the current marketplace condition.
        - Highlight the most important figures.

        2. Market Overview
        - Analyze active listings, listed quantity, total bids,
          completed transactions, and sales value.

        3. Crop Performance
        - Identify crops with strong and weak marketplace activity.
        - Compare their listing activity, bids, and completed sales.

        4. Price Trends
        - Summarize price movement at the overall market or crop-category level.
        - Do not create sections for individual crop prices.
        - Do not list every crop's date-by-date price history.
        - Do not include single-listing price baselines.
        - Mention broad category patterns only when the supplied data supports them.
        - Remember these are starting prices, not final selling prices.

        5. Recommendations
        - Provide practical recommendations for farmers and buyers.
        - Base every recommendation on the supplied data.

        IMPORTANT RULES:
        - Use only the supplied statistics.
        - Never invent figures, trends, or marketplace events.
        - Do not assume that an ongoing transaction is a completed sale.
        - Only completed transactions count toward total sales value.
        - If there is insufficient data, clearly mention the limitation.
        - Do not claim that a crop or farmer is performing poorly
          solely because its data is limited.
        - Use Philippine pesos (₱) for monetary values.
        - Use kilograms (kg) for quantities.
        - Write in clear, professional, easy-to-understand language.
        - Format the report using Markdown headings and bullet points.
        """;

        // 4. Generate the report using the existing GeminiService.
        string reportContent = await _geminiService
            .GenerateResponseAsync(prompt, cancellationToken);

        // 6. Determine the reporting period.
        DateTime periodStart = startDate ?? (priceTrends.Any() ? priceTrends.Min(t => t.Date).Date : DateTime.UtcNow.Date);
        DateTime periodEnd = endDate ?? DateTime.UtcNow.Date;

        // 7. Get the configured Gemini model name.
        string modelName =
            _configuration["Gemini:Model"] ?? "Unknown";

        // 8. Save the generated report.
        var report = new AiMarketReport
        {
            GeneratedBy = userId,
            ReportType = isOverall ? "Overall Market Report" : "Custom Period Market Report",
            PeriodStart = periodStart,
            PeriodEnd = periodEnd,
            ReportContent = reportContent,
            ModelName = modelName,
            GeneratedAt = DateTime.UtcNow
        };

        _context.AiMarketReports.Add(report);

        await _context.SaveChangesAsync(cancellationToken);

        // 9. Return the report DTO.
        return new MarketReportDto
        {
            ReportId = report.ReportId,
            ReportType = report.ReportType,
            ReportContent = report.ReportContent,
            ModelName = report.ModelName,
            PeriodStart = report.PeriodStart,
            PeriodEnd = report.PeriodEnd,
            GeneratedAt = report.GeneratedAt
        };
    }
}
