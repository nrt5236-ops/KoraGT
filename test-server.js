const assert = require('assert');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function runTests() {
    console.log(`Running KoraGT server checks against ${BASE_URL}...\n`);

    // 1. Telemetry endpoint responds with array including simulated server
    const containersRes = await fetch(`${BASE_URL}/api/containers`);
    assert.strictEqual(containersRes.status, 200, 'Expected 200 from /api/containers');
    const containers = await containersRes.json();
    assert.ok(Array.isArray(containers) && containers.length > 0, 'Expected workload telemetry array');
    console.log('PASS 1: /api/containers returned', containers.length, 'workload(s)');

    // 2. Protected routes block unauthenticated requests with 403
    const blockedJobsRes = await fetch(`${BASE_URL}/api/jobs`);
    assert.strictEqual(blockedJobsRes.status, 403, 'Expected 403 when locked on /api/jobs');

    const blockedDeployRes = await fetch(`${BASE_URL}/api/containers/deploy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Image: 'nginx:latest', HostConfig: { ReadonlyRootfs: true } })
    });
    assert.strictEqual(blockedDeployRes.status, 403, 'Expected 403 when locked on /api/containers/deploy');
    console.log('PASS 2: Protected endpoints blocked with 403 while locked');

    // 3. Login succeeds with valid credentials and returns bearer token
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'admin' })
    });
    assert.strictEqual(loginRes.status, 200, 'Expected 200 on valid login');
    const loginData = await loginRes.json();
    assert.ok(loginData.token && loginData.token.startsWith('kgt_sess_'), 'Expected session token');
    const token = loginData.token;
    console.log('PASS 3: Password login issued session token');

    // 4. Protected route succeeds when authenticated
    const authedJobsRes = await fetch(`${BASE_URL}/api/jobs`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    assert.strictEqual(authedJobsRes.status, 200, 'Expected 200 on /api/jobs with valid token');
    const jobsPayload = await authedJobsRes.json();
    assert.ok(Array.isArray(jobsPayload.jobs), 'Expected jobs array in audit ledger');
    console.log('PASS 4: Authenticated /api/jobs returned', jobsPayload.jobs.length, 'audit entry/entries');

    // 5. Stress test endpoint triggers spike on sim-server-01
    const stressRes = await fetch(`${BASE_URL}/api/containers/sim-server-01/stress`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ durationSec: 10 })
    });
    assert.strictEqual(stressRes.status, 200, 'Expected 200 on /api/containers/sim-server-01/stress');
    const stressData = await stressRes.json();
    assert.strictEqual(stressData.success, true, 'Expected stress test success');
    console.log('PASS 5: Stress test triggered on sim-server-01');

    // 6. Pre-launch safety check endpoint returns auditLog
    const deployRes = await fetch(`${BASE_URL}/api/containers/deploy`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            Image: 'nginx:latest',
            User: '1000',
            HostConfig: {
                ReadonlyRootfs: true,
                CapDrop: ['ALL'],
                RestartPolicy: { Name: 'always' },
                SecurityOpt: ['seccomp=default']
            }
        })
    });
    assert.strictEqual(deployRes.status, 200, 'Expected 200 on /api/containers/deploy');
    const deployData = await deployRes.json();
    assert.ok(Array.isArray(deployData.auditLog) && deployData.auditLog.length >= 4, 'Expected NIST safety checks');
    console.log('PASS 6: Pre-launch safety screening returned', deployData.auditLog.length, 'compliance checks');

    // 7. Logout revokes token so reuse returns 403
    const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
    });
    assert.strictEqual(logoutRes.status, 200, 'Expected 200 on /api/auth/logout');

    const postLogoutJobsRes = await fetch(`${BASE_URL}/api/jobs`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    assert.strictEqual(postLogoutJobsRes.status, 403, 'Expected 403 after token revocation');
    console.log('PASS 7: Token revoked on logout and rejected with 403 afterward\n');

    console.log('ALL SERVER TESTS PASSED.');
}

runTests().catch(err => {
    console.error('TEST FAILED:', err.message);
    process.exit(1);
});