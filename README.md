# Energy — Smart Meter Billing Workflow

An AWS Step Functions sample workflow for smart meter data processing, energy usage calculation, anomaly detection, bill generation, and outage recovery, built to run locally with [Thrubit](https://thrubit.io).

---

## Overview

This project models the end-to-end lifecycle of a smart meter billing cycle — from raw AMI meter readings through validation, usage calculation, anomaly screening, bill generation, payment processing, and customer notification — using four complementary state machines.

| State Machine | Type | Description |
|---|---|---|
| `meter-billing-pipeline` | STANDARD | Full billing pipeline for a single meter reading |
| `bulk-meter-processing` | STANDARD | Batch processing with per-reading parallel analysis |
| `outage-recovery` | STANDARD | Grid outage recovery with stabilization wait and clearance checks |
| `express-usage-query` | EXPRESS | Fast-path real-time usage query with anomaly screen |

---

## State Machines

### `meter-billing-pipeline`

The primary workflow for processing a single smart meter reading end-to-end.

**Flow:**
```
ValidateMeterReading → IsReadingValid → CheckMeterStatus → IsMeterOnline
  → CalculateUsage
  → AnomalyAndBillingAnalysis (Parallel)
      ├─ DetectAnomaly
      └─ GenerateBill
  → IsAnomalyFlagged
      ├─ ProcessPayment → NotifyCustomer → BillingComplete ✓
      └─ FlagForReview → AnomalyFlagged ✗
```

**Lambdas used:** `ValidateMeterReading`, `CheckMeterStatus`, `CalculateUsage`, `DetectAnomaly`, `GenerateBill`, `ProcessPayment`, `NotifyCustomer`

---

### `bulk-meter-processing`

Processes a batch of meter readings concurrently (up to 5 at a time) using a **Map** state. Each reading independently validates, then runs usage calculation and anomaly detection in parallel before bill generation or flagging.

**Flow per reading (inside Map):**
```
ValidateReading → IsReadingValid → CalculateAndDetect (Parallel)
    ├─ CalculateUsage
    └─ DetectAnomaly
  → IsCleanReading
      ├─ GenerateBill ✓
      └─ FlagForManualReview ✗
```

**Input:** `event-batch.json` — object with a `readings` array

---

### `outage-recovery`

Handles end-to-end recovery for a power outage at a service address with a built-in **grid stabilization Wait** before checking the meter.

**Flow:**
```
SetOutageDefaults → ValidateOutageReport → IsOutageReportValid
  → GridStabilizationWait (Wait 3s)
  → RecoveryClearance (Parallel)
      ├─ PostOutageMeterCheck
      └─ PostOutageAnomalyCheck
  → IsGridClear
      ├─ NotifyOutageRestored → RecoveryComplete ✓
      └─ RecoveryFailed ✗
```

**Input:** `event-outage.json` — meterId, outageId, outageType, reportedAt

---

### `express-usage-query`

A lightweight **EXPRESS** workflow for real-time energy usage lookups. Validates the meter, calculates usage, screens for anomalies, then waits briefly for telemetry sync before confirming data is live.

**Flow:**
```
SetQueryMeta → ValidateMeterReading → IsReadingValid
  → CalculateUsage → AnomalyScreen → IsAnomalyDetected
      ├─ TelemetrySyncWait (2s) → UsageDataLive ✓
      └─ AnomalyFlagged ✗
```

**Input:** `event-usage-query.json` — meterId, currentReading, previousReading, unit

---

## Lambda Functions

| Function | Handler | Description |
|---|---|---|
| `ValidateMeterReading` | `validate-meter-reading.handler` | Validates meterId, accountId, numeric readings, readingDate, unit enum; rejects negative consumption |
| `CheckMeterStatus` | `check-meter-status.handler` | Queries AMI network for meter online status, battery level, signal strength, tamper flag, and firmware version |
| `CalculateUsage` | `calculate-usage.handler` | Computes total kWh consumed with peak/off-peak split, daily average, and billing period length |
| `DetectAnomaly` | `detect-anomaly.handler` | Flags usage spikes (>3× historical avg), usage drops (<10% historical avg), and tamper events |
| `GenerateBill` | `generate-bill.handler` | Calculates energy charges, daily supply charges, taxes, and generates an itemised bill with due date |
| `ProcessPayment` | `process-payment.handler` | Processes direct debit or invoice payment, returns transaction reference and payment status |
| `NotifyCustomer` | `notify-customer.handler` | Dispatches BILL_READY, OUTAGE_RESTORED, ANOMALY_ALERT, or PAYMENT_CONFIRMED notifications via SMS, email, and portal |

All lambdas use `async/await` with a simulated 2-second processing delay (`setTimeout`) and structured `console.log` output for visual progress tracking in Thrubit.

---

## Sample Events

| File | Use With |
|---|---|
| `events/event-meter-reading.json` | `meter-billing-pipeline` |
| `events/event-batch.json` | `bulk-meter-processing` |
| `events/event-outage.json` | `outage-recovery` |
| `events/event-usage-query.json` | `express-usage-query` |

---

## Setup

1. Open the project folder in Thrubit
2. Point Thrubit to this directory as your SAM project root
3. Select a state machine and paste an event from the `events/` folder
4. Click **Run** to execute locally with real-time visualization

> Lambdas run in isolated Node.js processes — no AWS credentials required for local execution.

---

## Project Structure

```
energy/smart-meter-billing-workflow/
├── template.yaml                          # SAM template (7 functions, 4 state machines)
├── README.md
├── lambdas/
│   ├── validate-meter-reading.js
│   ├── check-meter-status.js
│   ├── calculate-usage.js
│   ├── detect-anomaly.js
│   ├── generate-bill.js
│   ├── process-payment.js
│   └── notify-customer.js
├── statemachines/
│   ├── meter-billing-pipeline.asl.json
│   ├── bulk-meter-processing.asl.json
│   ├── outage-recovery.asl.json
│   └── express-usage-query.asl.json
└── events/
    ├── event-meter-reading.json
    ├── event-batch.json
    ├── event-outage.json
    └── event-usage-query.json
```


---

<a href="https://thrubit.io"><img src="https://img.shields.io/badge/Built%20for-Thrubit-35c2f8?style=for-the-badge"></a>
<img src="https://img.shields.io/badge/AWS-Lambda-F38B00?style=for-the-badge">
<img src="https://img.shields.io/badge/AWS-Step%20Functions-DD3446?style=for-the-badge">