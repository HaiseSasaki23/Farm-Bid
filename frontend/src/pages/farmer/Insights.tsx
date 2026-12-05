import { useMemo, useState } from 'react';
import { BarChart3, LineChart, RefreshCw, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useQuery } from '../../hooks/useQuery';
import { dateShort, num, peso } from '../../lib/format';
import { aiReportService, marketInsightsService } from '../../services';
import type { CropPerformance, PriceTrend } from '../../types';
import { Empty, ErrorBanner, Loading, Modal, PageHeader, Stat } from '../../components/ui';

function inlineReport(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => part.startsWith('**') && part.endsWith('**')
    ? <strong key={index}>{part.slice(2, -2)}</strong>
    : <span key={index}>{part}</span>);
}

function renderReportLines(lines: string[]) {
  const nodes = [];
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
  const isFence = (line: string) => /^```/.test(line.trim());
  const isAsciiBorder = (line: string) => {
    const trimmed = line.trim();
    // Gemini sometimes prefixes an ASCII table header with a border and
    // appends the last few column names to that same line.
    return /^\+[-+\s]+\+?$/.test(trimmed) || (trimmed.startsWith('+') && trimmed.includes('|'));
  };
  const isMarkdownSeparator = (line: string) => {
    const values = cells(line);
    return values.length > 1 && values.every((cell) => /^:?-{2,}:?$/.test(cell));
  };
  const nextTableLine = (from: number) => {
    for (let candidate = from; candidate < lines.length; candidate += 1) {
      const trimmed = lines[candidate].trim();
      if (trimmed && !isFence(trimmed)) return { index: candidate, value: trimmed };
    }
    return null;
  };

  for (let index = 0; index < lines.length; index += 1) {
    const value = lines[index].trim();
    if (isFence(value) || isAsciiBorder(value)) continue;
    if (!value) { nodes.push(<div key={index} style={{ height: 6 }} />); continue; }
    const next = nextTableLine(index + 1);
    const nextIsMarkdownSeparator = next != null && isMarkdownSeparator(next.value);
    const nextIsAsciiBorder = next != null && isAsciiBorder(next.value);
    const nextIsPipeRow = next != null && next.value.includes('|') && cells(next.value).length >= 3;
    if (value.includes('|') && cells(value).length >= 3 && (nextIsMarkdownSeparator || nextIsAsciiBorder || nextIsPipeRow)) {
      const headers = cells(value);
      const rows: string[][] = [];
      // Markdown and ASCII tables have a separator after the header. Some
      // Gemini responses omit it, so begin reading rows immediately there.
      index = next!.index + (nextIsMarkdownSeparator || nextIsAsciiBorder ? 1 : 0);
      while (index < lines.length) {
        const row = lines[index].trim();
        if (isFence(row) || isAsciiBorder(row)) { index += 1; break; }
        if (!row.includes('|')) break;
        rows.push(cells(row));
        index += 1;
      }
      index -= 1;
      nodes.push(<div key={`table-${index}`} className="table-wrap" style={{ margin: '14px 0' }}><table className="table compact"><thead><tr>{headers.map((header, cellIndex) => <th key={cellIndex}>{inlineReport(header)}</th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{headers.map((_, cellIndex) => <td key={cellIndex} className={cellIndex > 1 ? 'num' : undefined}>{inlineReport(row[cellIndex] ?? '—')}</td>)}</tr>)}</tbody></table></div>);
      continue;
    }
    if (/^Crop\s+Completed Sales.*Bids/i.test(value)) {
      const rowPattern = /^(.+?)\s+\[([^\]]+)\]\s+\((.+)\)$/;
      const cropRows: string[][] = [];
      let rowIndex = index + 1;
      while (rowIndex < lines.length) {
        const match = lines[rowIndex].trim().match(rowPattern);
        if (!match) break;
        cropRows.push([match[1], match[2], match[3]]);
        rowIndex += 1;
      }
      if (cropRows.length) {
        nodes.push(<div key={`crop-table-${index}`} className="table-wrap" style={{ margin: '14px 0' }}><table className="table compact"><thead><tr><th>Crop</th><th>Completed sales</th><th>Activity</th></tr></thead><tbody>{cropRows.map((row, rowIndex) => <tr key={rowIndex}><td><strong>{row[0]}</strong></td><td className="num">{inlineReport(row[1])}</td><td>{inlineReport(row[2])}</td></tr>)}</tbody></table></div>);
        index = rowIndex - 1;
        continue;
      }
    }
    const subheading = value.match(/^#{1,3}\s+(.+)$/);
    if (subheading) nodes.push(<h4 key={index} style={{ margin: '12px 0 6px' }}>{inlineReport(subheading[1])}</h4>);
    else if (/^[-*]\s+/.test(value)) nodes.push(<div key={index} style={{ display: 'flex', gap: 9, margin: '5px 0' }}><span style={{ color: 'var(--leaf)', fontWeight: 800 }}>•</span><span>{inlineReport(value.replace(/^[-*]\s+/, ''))}</span></div>);
    else nodes.push(<p key={index} style={{ margin: '7px 0' }}>{inlineReport(value)}</p>);
  }
  return nodes;
}

function CropPerformanceTable({ rows }: { rows: CropPerformance[] }) {
  return <div className="table-wrap" style={{ margin: '14px 0' }}>
    <table className="table compact">
      <thead><tr><th>Category</th><th>Crop</th><th>Listed</th><th>Active</th><th>Bids</th><th>Completed</th><th>Sales value</th></tr></thead>
      <tbody>{rows.map((row) => <tr key={`${row.categoryId}-${row.cropName}`}>
        <td>{row.categoryName}</td><td><strong>{row.cropName}</strong></td>
        <td className="num">{num(row.totalQuantityListedKg)} kg</td><td className="num">{row.activeListings}</td>
        <td className="num">{row.totalBids}</td><td className="num">{row.completedTransactions}</td><td className="num">{peso(row.totalSalesValue)}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

function ReportContent({ content, cropRows }: { content: string; cropRows: CropPerformance[] }) {
  const sections: { title: string; lines: string[] }[] = [];
  let current: { title: string; lines: string[] } = { title: 'Overview', lines: [] };
  content.split(/\r?\n/).forEach((line) => {
    const heading = line.trim().match(/^#{1,3}\s+(.+)$/);
    if (heading) {
      if (current.lines.some((x) => x.trim())) sections.push(current);
      current = { title: heading[1].replace(/\*\*/g, ''), lines: [] };
    } else if (!/^---+$/.test(line.trim()) && !/^Prepared by:/i.test(line.trim())) current.lines.push(line);
  });
  if (current.lines.some((x) => x.trim())) sections.push(current);

  const hiddenPriceSections = /starting prices?|price baseline|recorded starting prices?/i;
  const visibleSections = sections.filter((section) => !hiddenPriceSections.test(section.title));

  return <div className="report-body" style={{ display: 'grid', gap: 14 }}>
    {visibleSections.map((section, sectionIndex) => <article key={`${section.title}-${sectionIndex}`} className="card" style={{ padding: '18px 20px', background: 'var(--paper)' }}>
      <div className="row" style={{ gap: 10, marginBottom: 8 }}><span style={{ display: 'grid', placeItems: 'center', width: 30, height: 30, borderRadius: 10, background: 'var(--mango)', color: '#fff', fontWeight: 800 }}>{sectionIndex + 1}</span><h3 style={{ color: 'var(--ink)' }}>{section.title}</h3></div>
      <div style={{ lineHeight: 1.7 }}>
        {renderReportLines(section.lines)}
        {section.title.match(/crop performance/i) && cropRows.length > 0 && <CropPerformanceTable rows={cropRows} />}
      </div>
    </article>)}
  </div>;
}

function BarChart({ rows }: { rows: CropPerformance[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const categories = Array.from(rows.reduce((map, row) => {
    const current = map.get(row.categoryName) ?? { categoryName: row.categoryName, totalSalesValue: 0 };
    current.totalSalesValue += row.totalSalesValue;
    map.set(row.categoryName, current);
    return map;
  }, new Map<string, { categoryName: string; totalSalesValue: number }>()).values())
    .sort((a, b) => b.totalSalesValue - a.totalSalesValue).slice(0, 7);
  const data = selectedCategory ? rows.filter((row) => row.categoryName === selectedCategory).sort((a, b) => b.totalSalesValue - a.totalSalesValue) : categories;
  const max = Math.max(...data.map((x) => x.totalSalesValue), 1);
  if (!data.length) return <Empty title="No crop data yet">Charts will appear after listings and bids are recorded.</Empty>;
  return <>
    <div className="chart" style={{ height: 220 }} role="img" aria-label={selectedCategory ? `Crop performance in ${selectedCategory}` : 'Crop performance by category'}>
    {data.map((x) => {
      const label = selectedCategory ? (x as CropPerformance).cropName : (x as { categoryName: string }).categoryName;
      const key = selectedCategory ? `${(x as CropPerformance).cropName}-${(x as CropPerformance).categoryName}` : (x as { categoryName: string }).categoryName;
      return <div key={key} title={`${label}: ${peso(x.totalSalesValue)}`} role={!selectedCategory ? 'button' : undefined} tabIndex={!selectedCategory ? 0 : undefined} onClick={!selectedCategory ? () => setSelectedCategory((x as { categoryName: string }).categoryName) : undefined} onKeyDown={!selectedCategory ? (e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedCategory((x as { categoryName: string }).categoryName); } : undefined} style={{ cursor: !selectedCategory ? 'pointer' : undefined }}>
      <i style={{ height: `${Math.max(8, (x.totalSalesValue / max) * 170)}px`, background: 'linear-gradient(180deg, var(--mango), var(--leaf))' }} />
      <span className="chart-n truncate" style={{ maxWidth: 90 }}>{label}</span>
      <span className="chart-d num">{peso(x.totalSalesValue)}</span>
    </div>;
    })}
    </div>
    <div className="row spread small muted" style={{ marginTop: 8 }}><span>{selectedCategory ? 'Crop breakdown' : 'Click a category to explore its crops'}</span>{selectedCategory && <button className="btn secondary sm" onClick={() => setSelectedCategory(null)}>All categories</button>}</div>
    {selectedCategory && <Modal title={`${selectedCategory} crop performance`} onClose={() => setSelectedCategory(null)}><div style={{ padding: '4px 0 10px' }}><p className="small muted" style={{ marginBottom: 14 }}>Sales value by crop in this category.</p><div className="chart" style={{ height: 220 }}>{data.map((x) => <div key={(x as CropPerformance).cropName}><i style={{ height: `${Math.max(8, (x.totalSalesValue / max) * 170)}px`, background: 'linear-gradient(180deg, var(--mango), var(--leaf))' }} /><span className="chart-n truncate" style={{ maxWidth: 110 }}>{(x as CropPerformance).cropName}</span><span className="chart-d num">{peso(x.totalSalesValue)}</span></div>)}</div></div></Modal>}
  </>;
}

function TrendChart({ rows }: { rows: PriceTrend[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const data = rows.slice().sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
  if (!data.length) return <Empty title="No price history yet">Starting-price trends will appear as listings accumulate.</Empty>;
  const min = Math.min(...data.map((x) => x.averageStartingPrice));
  const max = Math.max(...data.map((x) => x.averageStartingPrice));
  const span = max - min || 1;
  const y = (x: PriceTrend) => 190 - ((x.averageStartingPrice - min) / span) * 155;
  const points = data.map((x, i) => `${(i / Math.max(1, data.length - 1)) * 100},${y(x)}`).join(' ');
  const hoveredPoint = hovered == null ? null : data[hovered];
  const hoveredX = hovered == null ? 0 : (hovered / Math.max(1, data.length - 1)) * 100;
  const hoveredY = hoveredPoint == null ? 0 : y(hoveredPoint);
  return <div style={{ position: 'relative' }}>
    <svg viewBox="0 0 100 210" preserveAspectRatio="none" style={{ width: '100%', height: 220 }} role="img" aria-label="Average starting price trend">
      <path d="M 0 190 H 100 M 0 110 H 100 M 0 30 H 100" stroke="var(--line)" strokeWidth="0.6" fill="none" />
      <polyline points={points} fill="none" stroke="var(--leaf)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      {data.map((x, i) => <circle key={x.date} cx={(i / Math.max(1, data.length - 1)) * 100} cy={y(x)} r="2.4" fill="var(--mango)" style={{ cursor: 'pointer' }} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}><title>{dateShort(x.date)} · {peso(x.averageStartingPrice)}</title></circle>)}
    </svg>
    {hoveredPoint && <div style={{ position: 'absolute', left: `${hoveredX}%`, top: `${Math.max(0, (hoveredY / 210) * 100 - 18)}%`, transform: 'translateX(-50%)', pointerEvents: 'none', background: 'var(--ink)', color: 'var(--paper)', borderRadius: 8, padding: '7px 10px', whiteSpace: 'nowrap', fontSize: '0.78rem', fontWeight: 700, boxShadow: '0 6px 16px rgba(0,0,0,.18)', zIndex: 2 }}><div>{dateShort(hoveredPoint.date)}</div><strong>{peso(hoveredPoint.averageStartingPrice)}</strong></div>}
    <div className="row spread small muted"><span>{dateShort(data[0].date)}</span><strong>{peso(min)}–{peso(max)}</strong><span>{dateShort(data[data.length - 1].date)}</span></div>
  </div>;
}

export function Insights() {
  const { user } = useAuth();
  const isFarmer = user?.role === 'Farmer';
  const q = useQuery(async () => {
    const [crops, trends, reports, own] = await Promise.all([
      marketInsightsService.cropPerformance(), marketInsightsService.priceTrends(),
      aiReportService.list(), isFarmer ? marketInsightsService.myPerformance() : Promise.resolve(null),
    ]);
    return { crops, trends, reports, own };
  }, [isFarmer]);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [reportRange, setReportRange] = useState<'all' | 'custom'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const latest = useMemo(() => q.data?.reports?.[0], [q.data]);

  const generate = async () => {
    setGenerating(true); setGenerateError(null);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const period = reportRange === 'all'
        ? { isOverall: true, startDate: user?.createdAt?.slice(0, 10), endDate: today }
        : { isOverall: false, startDate: startDate || undefined, endDate: endDate || today };
      if (reportRange === 'custom' && period.startDate && period.endDate && period.startDate > period.endDate) {
        throw new Error('The report start date must be before the end date.');
      }
      await aiReportService.generate(period); await q.reload();
    }
    catch (e) { setGenerateError(e instanceof Error ? e.message : 'Could not generate the report.'); }
    finally { setGenerating(false); }
  };

  if (q.loading && !q.data) return <Loading variant="page" />;
  if (q.error || !q.data) return <ErrorBanner message={q.error ?? 'Could not load market insights.'} />;
  const { crops, trends, reports, own } = q.data;
  return <>
    <PageHeader hero title="Market intelligence" subtitle="See what is moving in the marketplace, compare prices, and turn the data into a practical report." actions={<button className="btn mango" onClick={generate} disabled={generating}><Sparkles size={16} /> {generating ? 'Generating…' : 'Generate AI report'}</button>} />
    {generateError && <ErrorBanner message={generateError} />}
    <div className="stack-lg">
      {isFarmer && own && <section className="card"><div className="card-head"><h2>Your performance</h2><span className="small muted">Private to you</span></div><div className="grid-4" style={{ padding: 16 }}><Stat label="Your listings" value={own.totalListings} sub={`${own.activeListings} active`} /><Stat label="Bids received" value={own.totalBidsReceived} /><Stat label="Completed sales" value={own.completedTransactions} /><Stat label="Your sales value" value={own.totalSalesValue} format={peso} /></div></section>}
      <div className="grid-2">
        <section className="card"><div className="card-head"><h2><BarChart3 size={18} /> Crop performance</h2><span className="small muted">Sales value</span></div><div style={{ padding: '12px 18px 18px' }}><BarChart rows={crops} /></div></section>
        <section className="card"><div className="card-head"><h2><LineChart size={18} /> Price trends</h2><span className="small muted">Average starting price</span></div><div style={{ padding: '12px 18px 18px' }}><TrendChart rows={trends} /></div></section>
      </div>
      <section className="card"><div className="card-head"><div><h2><Sparkles size={18} /> AI market reports</h2><span className="small muted">Plain-language guidance based on current marketplace data</span></div><button className="btn secondary" onClick={generate} disabled={generating}><RefreshCw size={15} /> {generating ? 'Generating…' : 'Generate report'}</button></div><div style={{ padding: '18px 20px', borderBottom: '1px solid var(--line)', background: 'var(--leaf-soft)' }}><div style={{ display: 'grid', gap: 14, maxWidth: 520 }}><div><label className="small strong" htmlFor="report-range" style={{ display: 'block', marginBottom: 6 }}>Report period</label><select id="report-range" className="input" value={reportRange} onChange={(e) => setReportRange(e.target.value as 'all' | 'custom')} style={{ width: '100%' }}><option value="all">Overall report (from account start)</option><option value="custom">Choose a time period</option></select></div>{reportRange === 'custom' && <><div><label className="small strong" htmlFor="report-start" style={{ display: 'block', marginBottom: 6 }}>From</label><input id="report-start" className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ width: '100%' }} />{startDate && <div className="small muted" style={{ marginTop: 5 }}>{dateShort(startDate)}</div>}</div><div><label className="small strong" htmlFor="report-end" style={{ display: 'block', marginBottom: 6 }}>To</label><input id="report-end" className="input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ width: '100%' }} />{endDate && <div className="small muted" style={{ marginTop: 5 }}>{dateShort(endDate)}</div>}</div></>}</div></div>{latest ? <div style={{ padding: 20 }}><div className="small muted" style={{ marginBottom: 16 }}>{latest.reportType === 'Overall Market Report' ? 'Overall report' : 'Custom time-period report'} · {dateShort(latest.periodStart)} – {dateShort(latest.periodEnd)}</div><ReportContent content={latest.reportContent} cropRows={crops} /></div> : <div style={{ padding: 20 }}><Empty icon={<Sparkles size={22} />} title="No reports yet">Choose a period and generate a report to get tailored market guidance.</Empty></div>}</section>
    </div>
  </>;
}

