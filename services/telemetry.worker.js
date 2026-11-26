const Docker = require('dockerode');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

const isWindows = process.platform === 'win32';
const docker = new Docker(
    isWindows 
        ? { socketPath: '//./pipe/docker_engine' } 
        : { socketPath: '/var/run/docker.sock' }
);

let cachedTelemetry = {
    containers: [],
    hostJava: null,
    lastUpdated: null,
    status: 'INITIALIZING'
};

class TelemetryWorker {
    constructor(hardwareProfile) {
        this.hw = hardwareProfile;
        this.intervalMs = 5000; // Poll every 5 seconds
        this.isPolling = false;
    }

    start() {
        console.log('[TELEMETRY WORKER] Background polling daemon started.');
        setInterval(() => this.poll(), this.intervalMs);
    }

    async poll() {
        if (this.isPolling) return;
        this.isPolling = true;

        try {
            const containersData = await this.fetchContainerMetrics();
            const javaData = await this.fetchHostJavaMetrics();

            cachedTelemetry = {
                containers: containersData,
                hostJava: javaData,
                lastUpdated: Date.now(),
                status: 'HEALTHY'
            };
        } catch (err) {
            cachedTelemetry.status = 'DEGRADED';
            console.error('[TELEMETRY WORKER] Poll warning:', err.message);
        } finally {
            this.isPolling = false;
        }
    }

    async fetchHostJavaMetrics() {
        if (!isWindows) return { active: false };
        try {
            const psCommand = 'powershell -NoProfile -Command "Get-CimInstance -ClassName Win32_PerfFormattedData_PerfProc_Process -Filter \\"Name=\'java\'\\" | Select-Object -Property PercentProcessorTime, WorkingSetPrivate | ConvertTo-Json"';
            const { stdout } = await execAsync(psCommand, { timeout: 2500 });
            
            if (!stdout || stdout.trim() === '') return { active: false };

            let metrics = JSON.parse(stdout.trim());
            if (Array.isArray(metrics)) metrics = metrics[0];

            return {
                active: true,
                cpu_percent: Math.min(Math.max(0, metrics.PercentProcessorTime || 0), 100.0 * this.hw.totalCores),
                memory_mb: parseFloat(((metrics.WorkingSetPrivate || 0) / (1024 * 1024)).toFixed(0))
            };
        } catch (e) {
            return { active: false, error: 'WMI_TIMEOUT' };
        }
    }

    async fetchContainerMetrics() {
        const list = [];
        try {
            const containers = await docker.listContainers({ all: true });
            for (const c of containers) {
                let cpuUsagePct = 0.0;
                let memoryUsageMb = 0.0;

                if (c.State === 'running') {
                    try {
                        const container = docker.getContainer(c.Id);
                        const stats = await container.stats({ stream: false });
                        const cpuDelta = stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage;
                        const systemDelta = stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage;
                        const numberCpus = stats.cpu_stats.online_cpus || this.hw.totalCores;
                        
                        if (systemDelta > 0.0 && cpuDelta > 0.0) {
                            cpuUsagePct = (cpuDelta / systemDelta) * numberCpus * 100.0;
                        }

                        const memUsageBytes = stats.memory_stats.usage || 0;
                        const cacheBytes = stats.memory_stats.stats?.cache || stats.memory_stats.stats?.inactive_file || 0;
                        memoryUsageMb = Math.max(0, memUsageBytes - cacheBytes) / (1024 * 1024);
                    } catch (ex) {}
                }

                list.push({
                    name: c.Names[0].replace('/', ''),
                    image: c.Image,
                    id: c.Id.substring(0, 8),
                    status: c.State,
                    cpu: parseFloat(cpuUsagePct.toFixed(1)),
                    memory: parseFloat(memoryUsageMb.toFixed(0))
                });
            }
        } catch (dockerErr) {}
        return list;
    }

    getLatestState() {
        return cachedTelemetry;
    }
}

module.exports = TelemetryWorker;