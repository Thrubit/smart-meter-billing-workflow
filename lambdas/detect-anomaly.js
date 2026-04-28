exports.handler = async (event) => {
  const reading = event.reading || event;

  console.log(`Running anomaly detection for meter ${reading.meterId || "N/A"}...`);

  const totalUsage = reading.currentReading - reading.previousReading;
  const historicalAverage = reading.historicalAverageUsage || 450; // kWh/month baseline

  // Spike: >3x historical average; drop: <10% of historical average
  const usageRatio = totalUsage / historicalAverage;
  const isSpikeAnomaly = usageRatio > 3.0;
  const isDropAnomaly = totalUsage > 0 && usageRatio < 0.1;
  const isTamper = false; // would come from meter status in real pipeline

  const anomalyType = isSpikeAnomaly
    ? "USAGE_SPIKE"
    : isDropAnomaly
    ? "USAGE_DROP"
    : isTamper
    ? "TAMPER_DETECTED"
    : null;

  const isAnomaly = isSpikeAnomaly || isDropAnomaly || isTamper;

  const anomalyRecord = {
    meterId: reading.meterId,
    accountId: reading.accountId,
    isAnomaly,
    anomalyType,
    usageRatio: parseFloat(usageRatio.toFixed(4)),
    totalUsage,
    historicalAverage,
    requiresManualReview: isAnomaly,
    severity: isSpikeAnomaly ? "HIGH" : isDropAnomaly ? "MEDIUM" : null,
    detectedAt: new Date().toISOString()
  };

  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(
        `Anomaly detection for ${reading.meterId || "N/A"}: ${isAnomaly ? `ANOMALY — ${anomalyType}` : "CLEAN"} — ` +
        `Usage ratio: ${usageRatio.toFixed(2)}x historical avg (${historicalAverage} ${reading.unit || "kWh"})`
      );
      resolve();
    }, 2000);
  });

  return {
    ...anomalyRecord,
    message: isAnomaly
      ? `Anomaly detected: ${anomalyType} — usage is ${usageRatio.toFixed(1)}x the historical average`
      : "No anomalies detected — usage within expected range"
  };
};
