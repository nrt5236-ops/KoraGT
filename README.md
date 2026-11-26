\# KoraGT Unified Engine — Smart Energy \& Fleet Manager



KoraGT is a lightweight, cross-platform server energy management and security-hardened workload control plane. It merges real-time energy and financial telemetry (FinOps) with NIST SP 800-190 aligned pre-launch workload screening and automated shutoff guardrails—eliminating operational blind spots and unexpected electricity expenses without requiring external Docker daemons, Redis instances, or specialized hardware sensors.



\---



\## Core Features



\* \*\*Live Fleet \& Energy Telemetry:\*\* Interfaces directly with Node.js process metrics and host OS performance counters (with safe cross-platform fallbacks) to map real-time processor load and memory usage into live wattage (`W`) and estimated hourly electricity cost (`$/hr`).

\* \*\*Pre-Launch Safety Screening (NIST SP 800-190 Aligned):\*\* Evaluates workload configurations prior to startup against key hardening rules—verifying Read-Only system files, non-root user execution (`Run As Account ID`), stripped administrator privileges, and runtime isolation—generating an instant `PASS` / `FAIL` Pre-Launch Safety Screening Report.

\* \*\*Automated Cost \& Thermal Guard:\*\* Enforces user-configured Maximum Power Ceilings (`Watts`) and Maximum Hourly Spend Ceilings (`$ USD`), automatically pausing or flagging workloads if spikes exceed safe operating thresholds.

\* \*\*Facility Power Profile Calibration:\*\* Calibrates cost calculations to your physical environment using custom System Labels, Max Power Ratings (`Watts`), and Local Utility Rates (`$ per kWh`).

\* \*\*Role-Separated Access \& Permanent Audit Log:\*\* Defaults to \*\*View-Only Mode\*\* to prevent accidental changes and requires an authenticated admin session (\*\*Unlock Admin Controls\*\*) to modify thresholds, run stress tests, launch or stop workloads, or inspect the persistent \*\*Activity \& Safety Log\*\*.



\---



\## Prerequisites



\* \*\*Node.js:\*\* `v18.0.0` or higher (`node -v` to verify)

\* \*\*npm:\*\* Included with Node.js (`npm -v` to verify)

\* \*\*Web Browser:\*\* Any modern desktop browser (Google Chrome, Microsoft Edge, Firefox, or Safari)



\*(KoraGT runs out of the box on Windows, macOS, and Linux with zero external database or container daemon dependencies.)\*



\---



\## Installation \& Quick Start (Fresh Machine)



1\. \*\*Clone the repository and navigate to the project directory:\*\*

&#x20;  ```bash

&#x20;  git clone <YOUR\_GITHUB\_REPO\_URL>

&#x20;  cd <YOUR\_REPO\_FOLDER\_NAME>

