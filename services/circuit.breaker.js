const Docker = require('dockerode');
const isWindows = process.platform === 'win32';
const docker = new Docker(
    isWindows 
        ? { socketPath: '//./pipe/docker_engine' } 
        : { socketPath: '/var/run/docker.sock' }
);

class FinOpsCircuitBreaker {
    constructor(ledgerManager, options = {}) {
        this.ledger = ledgerManager;
        this.maxWattsThreshold = options.maxWatts || 115.0;
        this.maxHourlyCostUsd = options.maxHourlyCost || 0.015;
        this.enabled = true;
    }

    setThresholds({ maxWatts, maxHourlyCost, enabled }) {
        if (maxWatts !== undefined) this.maxWattsThreshold = parseFloat(maxWatts);
        if (maxHourlyCost !== undefined) this.maxHourlyCostUsd = parseFloat(maxHourlyCost);
        if (enabled !== undefined) this.enabled = Boolean(enabled);
        return this.getStatus();
    }

    getStatus() {
        return {
            enabled: this.enabled,
            maxWattsThreshold: this.maxWattsThreshold,
            maxHourlyCostUsd: this.maxHourlyCostUsd
        };
    }

    async evaluateAndEnforce(telemetryState, calculatePowerFn) {
        if (!this.enabled || !telemetryState || !telemetryState.containers) return [];

        const actionsTaken = [];

        for (const container of telemetryState.containers) {
            if (container.status !== 'running') continue;

            const powerMetrics = calculatePowerFn(container.cpu, 0);
            const breachedWatts = powerMetrics.power_draw_watts > this.maxWattsThreshold;
            const breachedCost = powerMetrics.burn_rate_per_hour > this.maxHourlyCostUsd;

            if (breachedWatts || breachedCost) {
                try {
                    const target = docker.getContainer(container.id);
                    await target.stop();

                    const reason = breachedWatts
                        ? `Power spike (${powerMetrics.power_draw_watts}W > ${this.maxWattsThreshold}W)`
                        : `Burn rate exceeded ($${powerMetrics.burn_rate_per_hour}/hr > $${this.maxHourlyCostUsd}/hr)`;

                    const jobId = this.ledger.recordAction('CIRCUIT_BREAKER_TRIP', {
                        container: container.name,
                        containerId: container.id,
                        reason
                    });

                    console.warn(`[CIRCUIT BREAKER] Stopped ${container.name} | Reason: ${reason}`);
                    actionsTaken.push({ container: container.name, reason, jobId });
                } catch (err) {
                    console.error(`[CIRCUIT BREAKER] Failed to stop ${container.name}:`, err.message);
                }
            }
        }

        return actionsTaken;
    }
}

module.exports = FinOpsCircuitBreaker;