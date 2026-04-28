exports.handler = async (event) => {
  const reading = event.reading || event;

  console.log(`Checking meter hardware status for meter ${reading.meterId || "N/A"}...`);

  // Simulate AMI (Advanced Metering Infrastructure) status lookup
  const meterStatus = {
    meterId: reading.meterId,
    online: true,
    lastCommunication: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 min ago
    batteryLevel: "GOOD",
    signalStrength: "STRONG",
    tamperDetected: false,
    firmwareVersion: "4.2.1",
    meterType: reading.meterType || "SMART_AMI",
    communicationProtocol: "ZIGBEE_868",
    serviceStatus: "ACTIVE"
  };

  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(
        `Meter ${reading.meterId || "N/A"} status: ${meterStatus.online ? "ONLINE" : "OFFLINE"} — ` +
        `Last comm: ${meterStatus.lastCommunication}, ` +
        `Tamper: ${meterStatus.tamperDetected ? "DETECTED" : "NONE"}, ` +
        `Signal: ${meterStatus.signalStrength}`
      );
      resolve();
    }, 2000);
  });

  return {
    ...meterStatus,
    checkedAt: new Date().toISOString()
  };
};
