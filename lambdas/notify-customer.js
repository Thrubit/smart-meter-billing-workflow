exports.handler = async (event) => {
  const reading = event.reading || event;
  const bill = event.bill || {};
  const notificationType = event.notificationType || "BILL_READY";

  console.log(
    `Sending ${notificationType} notification to customer ${reading.accountId || "N/A"}...`
  );

  const channels = [];
  if (reading.email) channels.push("EMAIL");
  if (reading.phoneNumber) channels.push("SMS");
  channels.push("PORTAL");

  const messages = {
    BILL_READY: `Your energy bill of $${bill.totalAmount || "N/A"} is ready. Due: ${bill.dueDate || "N/A"}.`,
    OUTAGE_RESTORED: `Power has been restored to your service address. We apologise for the interruption.`,
    ANOMALY_ALERT: `Unusual energy usage detected on your account. Please review your recent consumption.`,
    PAYMENT_CONFIRMED: `Payment of $${bill.totalAmount || "N/A"} has been processed for your account.`
  };

  const notifications = channels.map((channel) => ({
    channel,
    destination: channel === "EMAIL" ? reading.email : channel === "SMS" ? reading.phoneNumber : "customer-portal",
    message: messages[notificationType] || messages["BILL_READY"],
    status: "SENT",
    sentAt: new Date().toISOString()
  }));

  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(
        `${notificationType} notification sent to account ${reading.accountId || "N/A"} ` +
        `via: ${channels.join(", ")}`
      );
      resolve();
    }, 2000);
  });

  return {
    notified: true,
    notificationType,
    accountId: reading.accountId,
    channels,
    notifications,
    message: `Customer notified via ${channels.join(", ")}`
  };
};
