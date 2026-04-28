exports.handler = async (event) => {
  const reading = event.reading || event;
  const bill = event.bill || {};

  console.log(
    `Processing payment for account ${reading.accountId || "N/A"}, ` +
    `bill ${bill.billId || "N/A"}, amount $${bill.totalAmount || "N/A"}...`
  );

  const paymentMethod = reading.paymentMethod || "DIRECT_DEBIT";

  // Simulate payment processor response
  const paymentRecord = {
    paymentId: `PAY-${Date.now()}`,
    billId: bill.billId,
    accountId: reading.accountId,
    amount: bill.totalAmount || 0,
    currency: bill.currency || "USD",
    paymentMethod,
    transactionReference: `TXN-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    status: "PROCESSED",
    processedAt: new Date().toISOString(),
    scheduledDate: bill.dueDate || new Date().toISOString().slice(0, 10)
  };

  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(
        `Payment processed for account ${reading.accountId || "N/A"} — ` +
        `Payment ID: ${paymentRecord.paymentId}, Amount: $${paymentRecord.amount}, ` +
        `Method: ${paymentMethod}, Ref: ${paymentRecord.transactionReference}`
      );
      resolve();
    }, 2000);
  });

  return {
    paid: true,
    paymentRecord,
    message: `Payment ${paymentRecord.paymentId} processed: $${paymentRecord.amount} via ${paymentMethod}`
  };
};
