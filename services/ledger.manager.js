class LedgerManager {
    constructor(maxCapacity = 1000) {
        this.ledger = [];
        this.maxCapacity = maxCapacity;
    }

    recordAction(name, data = {}) {
        const jobId = 'job-' + Date.now();
        const entry = { id: jobId, name, data, timestamp: Date.now() };
        
        this.ledger.unshift(entry);
        if (this.ledger.length > this.maxCapacity) {
            this.ledger.pop();
        }
        return jobId;
    }

    getRecentJobs(limit = 10) {
        return {
            counts: { completed: this.ledger.length },
            jobs: this.ledger.slice(0, limit)
        };
    }
}

module.exports = LedgerManager;