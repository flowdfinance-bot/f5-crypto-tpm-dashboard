export default function CorrelationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Correlation Lab</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Price-Fundamental correlation analysis. Requires 90+ days of
          historical data to produce meaningful results.
        </p>
      </div>

      <div className="bg-card border border-border rounded-lg p-8 text-center">
        <div className="text-4xl mb-4">&#128202;</div>
        <h2 className="text-lg font-medium mb-2">
          Accumulating Historical Data
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          The Correlation Lab requires at least 30 days of daily snapshots to
          compute meaningful correlations. Charts will appear automatically once
          sufficient data has been collected via the daily cron refresh.
        </p>
        <div className="mt-4 text-xs text-muted-foreground">
          Available analyses (once data is sufficient):
        </div>
        <ul className="text-xs text-muted-foreground mt-2 space-y-1">
          <li>Correlation Matrix Heatmap (Price vs. all metrics)</li>
          <li>Lead-Lag Analysis (cross-correlation with -30 to +30 day lags)</li>
          <li>Fundamentals vs. Price Dual-Axis Chart</li>
          <li>Sector-Level Correlation Ranking</li>
          <li>Mean Reversion Indicator (z-scores vs. 365d average)</li>
        </ul>
      </div>
    </div>
  );
}
