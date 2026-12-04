import type {
  AnonymizedFarmerPerformance,
  CropPerformance,
  FarmerOwnPerformance,
  MarketOverview,
  MarketReport,
  PriceTrend,
} from '../types';
import { request } from '../lib/http';

export const marketInsightsService = {
  overview: () => request<MarketOverview>('/api/market-insights/overview'),
  cropPerformance: () => request<CropPerformance[]>('/api/market-insights/crop-performance'),
  priceTrends: () => request<PriceTrend[]>('/api/market-insights/price-trends'),
  farmerPerformance: () => request<AnonymizedFarmerPerformance[]>('/api/market-insights/farmer-performance'),
  myPerformance: () => request<FarmerOwnPerformance>('/api/market-insights/my-performance'),
};

export const aiReportService = {
  list: () => request<MarketReport[]>('/api/ai-reports'),
  generate: (period?: { isOverall?: boolean; startDate?: string; endDate?: string }) => request<MarketReport>('/api/ai-reports/generate', {
    method: 'POST',
    body: JSON.stringify(period ?? {}),
  }),
};

