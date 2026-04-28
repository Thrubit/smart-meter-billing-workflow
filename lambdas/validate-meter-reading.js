exports.handler = async (event) => {
  const reading = event.reading || event;

  console.log("Validating meter reading:", reading);

  const missingFields = [];
  if (!reading.meterId) missingFields.push("meterId");
  if (!reading.accountId) missingFields.push("accountId");
  if (reading.currentReading === undefined || typeof reading.currentReading !== "number") missingFields.push("currentReading");
  if (reading.previousReading === undefined || typeof reading.previousReading !== "number") missingFields.push("previousReading");
  if (!reading.readingDate) missingFields.push("readingDate");
  if (!reading.unit || !["kWh", "therms", "CCF", "MWh"].includes(reading.unit)) missingFields.push("unit");

  const isNegativeConsumption = reading.currentReading < reading.previousReading;
  const isValid = missingFields.length === 0 && !isNegativeConsumption;

  const validationErrors = [...missingFields];
  if (isNegativeConsumption) validationErrors.push("currentReading cannot be less than previousReading");

  await new Promise((resolve) => {
    setTimeout(() => {
      console.log(
        `Meter reading validation for ${reading.meterId || "N/A"}: ${isValid ? "VALID" : "INVALID"}` +
        `${validationErrors.length ? ` — errors: ${validationErrors.join(", ")}` : ""}`
      );
      resolve();
    }, 2000);
  });

  return {
    isValid,
    validationErrors,
    message: isValid
      ? "Meter reading is valid and ready for processing"
      : `Validation failed: ${validationErrors.join(", ")}`,
    originalReading: reading
  };
};
