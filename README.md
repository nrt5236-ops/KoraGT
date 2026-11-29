
KoraGT Unified Engine — Smart Energy & Fleet Manager
KoraGT is a lightweight, cross-platform server energy management and security-hardened workload control plane. It merges real-time energy and financial telemetry (FinOps) with NIST SP 800-190 aligned pre-launch workload screening and automated shutoff guardrails—eliminating operational blind spots and unexpected electricity expenses without requiring external Docker daemons, Redis instances, or specialized hardware sensors.


Core Features
Live Fleet & Energy Telemetry: Interfaces directly with Node.js process metrics and host OS performance counters (with safe cross-platform fallbacks) to map real-time processor load and memory usage into live wattage (W) and estimated hourly electricity cost ($/hr).
Pre-Launch Safety Screening (NIST SP 800-190 Aligned): Evaluates workload configurations prior to startup against key hardening rules—verifying Read-Only system files, non-root user execution (Run As Account ID), stripped administrator privileges, and runtime isolation—generating an instant PASS / FAIL Pre-Launch Safety Screening Report.
Automated Cost & Thermal Guard: Enforces user-configured Maximum Power Ceilings (Watts) and Maximum Hourly Spend Ceilings ($ USD), automatically pausing or flagging workloads if spikes exceed safe operating thresholds.
Facility Power Profile Calibration: Calibrates cost calculations to your physical environment using custom System Labels, Max Power Ratings (Watts), and Local Utility Rates ($ per kWh).
Role-Separated Access & Permanent Audit Log: Defaults to View-Only Mode to prevent accidental changes and requires an authenticated admin session (Unlock Admin Controls) to modify thresholds, run stress tests, launch or stop workloads, or inspect the persistent Activity & Safety Log.


Tools & Software to Download
Node.js (includes npm): Download the LTS release (v18.0.0 or higher) from https://nodejs.org/ and run the installer (npm installs automatically with Node.js).
Git (optional): Download from https://git-scm.com/ if you want to clone with git clone—or skip installing Git and download the ZIP directly from GitHub.
Code Editor (optional): Download Visual Studio Code from https://code.visualstudio.com/ if you want to inspect or edit files in an editor.
Web Browser: Any modern desktop browser (Google Chrome, Microsoft Edge, Firefox, or Safari).

(KoraGT runs out of the box on Windows, macOS, and Linux with zero external Docker daemons, Redis instances, or specialized hardware sensors.)


Installation & Quick Start (Fresh Machine)
Get the repository from GitHub and open the project folder:

Using Git:

git clone <YOUR_GITHUB_REPO_URL>
cd <YOUR_REPO_FOLDER_NAME>

Or download the ZIP file from GitHub, extract it to a folder (for example, C:\kora\KoraGT-main), and open a terminal inside that folder.

Verify Node.js and npm are installed:

node -v
npm -v

(If either command fails, install Node.js LTS,from https://nodejs.org/en/download  open a new terminal window, and run the check again.)

Create or verify your .env file in the project root:

PORT=3000
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=<your_password_hash>
TOTP_SECRET=<your_totp_secret>

(Make sure the file is named .env, not .env.txt.)

Install project dependencies:

npm install

Start the KoraGT server:

node server.js

(If package.json maps "start" to app.js, running node server.js directly starts the KoraGT server on port 3000—or update "main" and "scripts.start" in package.json to server.js.)

Keep this terminal window open while using KoraGT.

Open the dashboard in your browser:

http://localhost:3000/dashboard

(Optional) Run the automated test checks: Open a second terminal in the same project folder and run:

node test-server.js


Using the Dashboard
View-Only Mode (Default): Anyone opening the dashboard can inspect live fleet telemetry, power draw, hourly cost estimates, and thresholds without risking accidental edits.
Unlock Admin Controls: Click Unlock Admin Controls and sign in with your admin credentials to run stress tests, deploy or stop workloads, update Automated Cost Guard ceilings or Facility Power Profile settings, and inspect the Activity & Safety Log (audit-ledger.json).


Troubleshooting
Port 3000 already in use: Stop the conflicting process or change PORT in .env and restart node server.js.
node or npm not recognized: Install Node.js LTS and open a fresh terminal window so PATH updates.
Missing dependencies: Run npm install inside the folder containing package.json.

