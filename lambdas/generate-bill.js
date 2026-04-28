exports.handler = async (event) => {
  const reading = event.reading || event;
  const usage = event.usage || {};

  console.log(`Generating bill for account ${reading.accountId || "N/A"}, meter ${reading.meterId || "N/A"}...`);

  const totalUsage = usage.totalUsage || (reading.currentReading - reading.previousReading);
  const peakUsage = usage.peakUsage || totalUsage * 0.6;
  const offPeakUsage = usage.offPeakUsage || totalUsage * 0.4;
  const unit = reading.unit || "kWh";

  // Tariff rates (cents per unit)
  const tariffs = {
    RES_STANDARD: { peak: 0.14, offPeak: 0.09, dailySupplyCharge: 1.10 },
    RES_TIME_OF_USE: { peak: 0.22, offPeak: 0.07, dailySupplyCharge: 1.10 },
    COM_STANDARD: { peak: 0.12, offPeak: 0.08, dailySupplyCharge: 3.50 },
    COM_DEMAND: { peak: 0.11, offPeak: 0.07, dailySupplyCharge: 8.00 }
  };

  const tariffCode = reading.tariffCode || "RES_STANDARD";
  const rates = tariffs[tariffCode] || tariffs["RES_STANDARD"];
  const billingDays = usage.billingDays || 30;

  const energyCharges = parseFloat(
    (peakUsage * rates.peak + offPeakUsage * rates.offPeak).toFixed(2)
  );
  const supplyCharges = parseFloat((rates.dailySupplyCharge * billingDays).toFixed(2));
  const taxes = parseFloat(((energyCharges + supplyCharges) * 0.085).toFixed(2));
  const totalAmount = parseFloat((energyCharges + supplyCharges + taxes).toFixed(2));

  const bill = {
    billId: `BILL-${Date.now()}`,
    accountId: reading.accountId,
    meterId: reading.meterId,
    billingPeriodStart: usage.billingPeriodStart || reading.billingPeriodStart,
    billingPeriodEnd: reading.readingDate,
    billingDays,
    tariffCode,
    energyCharges,
    supplyCharges,
    taxes,
    totalAmount,
    currency: "USD",
    dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    status: "GENERATED",
    lineItems: [
      { description: `Peak usage — ${peakUsage} ${unit} @ $${rates.peak}`, amount: parseFloat((peakUsage * rates.peak).toFixed(2)) },
      { description: `Off-peak usage — ${offPeakUsage} ${unit} @ $${rates.offPeak}`, amount: parseFloat((offPeakUsage * rates.offPeak).toFixed(2)) },
      { description: `Daily supply charge — ${billingDays} days @ $${rates.dailySupplyCharge}`, amount: supplyCharges },
      { description: "Taxes & levies (8.5%)", amount: taxes }
    ]
  };

  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(
        `Bill generated for account ${reading.accountId || "N/A"} — ` +
        `ID: ${bill.billId}, Total: $${totalAmount} (${totalUsage} ${unit}), ` +
        `Due: ${bill.dueDate}`
      );
      resolve();
    }, 2000);
  });

  return {
    generated: true,
    bill,
    message: `Bill ${bill.billId} generated: $${totalAmount} due ${bill.dueDate}`
  };
};
