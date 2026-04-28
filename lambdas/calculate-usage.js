exports.handler = async (event) => {
  const reading = event.reading || event;

  console.log(`Calculating energy usage for meter ${reading.meterId || "N/A"}...`);

  const totalUsage = reading.currentReading - reading.previousReading;
  const unit = reading.unit || "kWh";

  // Simulate peak/off-peak split (60% peak, 40% off-peak for residential)
  const peakUsage = parseFloat((totalUsage * 0.6).toFixed(4));
  const offPeakUsage = parseFloat((totalUsage * 0.4).toFixed(4));

  // Determine billing period in days
  const readStart = new Date(reading.billingPeriodStart || reading.readingDate);
  const readEnd = new Date(reading.readingDate);
  const billingDays = Math.max(
    1,
    Math.round((readEnd - readStart) / (1000 * 60 * 60 * 24))
  );

  const dailyAverage = parseFloat((totalUsage / billingDays).toFixed(4));

  const usageRecord = {
    meterId: reading.meterId,
    accountId: reading.accountId,
    totalUsage,
    peakUsage,
    offPeakUsage,
    unit,
    billingDays,
    dailyAverage,
    billingPeriodStart: reading.billingPeriodStart || reading.readingDate,
    billingPeriodEnd: reading.readingDate,
    tariffCode: reading.tariffCode || "RES_STANDARD"
  };

  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(
        `Usage calculated for ${reading.meterId || "N/A"}: ` +
        `${totalUsage} ${unit} total — ` +
        `Peak: ${peakUsage} ${unit}, Off-peak: ${offPeakUsage} ${unit}, ` +
        `Daily avg: ${dailyAverage} ${unit} over ${billingDays} days`
      );
      resolve();
    }, 2000);
  });

  return {
    calculated: true,
    usageRecord,
    message: `Usage calculated: ${totalUsage} ${unit} over ${billingDays} days`
  };
};
