const http = require('http');

function request(options, data) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, body });
                }
            });
        });
        req.on('error', reject);
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

async function verify() {
    // Start server
    const serverProcess = require('child_process').spawn('node', ['server.js'], { stdio: 'inherit' });

    // Wait for server to start
    await new Promise(r => setTimeout(r, 2000));

    console.log('--- Testing Registration ---');
    const uniqueId = Date.now();
    const user = {
        name: 'Test User',
        username: `user_${uniqueId}`,
        email: `test_${uniqueId}@example.com`,
        password: 'password123'
    };

    try {
        const regRes = await request({
            hostname: 'localhost', port: 3000, path: '/auth/register', method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, user);
        console.log('Register Status:', regRes.status);
        console.log('Register Body:', regRes.body);

        console.log('\n--- Testing Login (Email) ---');
        const loginEmailRes = await request({
            hostname: 'localhost', port: 3000, path: '/auth/login', method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { identifier: user.email, password: user.password });
        console.log('Login (Email) Status:', loginEmailRes.status);
        console.log('Token present:', !!loginEmailRes.body.token);

        console.log('\n--- Testing Login (Username) ---');
        const loginUserRes = await request({
            hostname: 'localhost', port: 3000, path: '/auth/login', method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { identifier: user.username, password: user.password });
        console.log('Login (Username) Status:', loginUserRes.status);
        console.log('Token present:', !!loginUserRes.body.token);

    } catch (e) {
        console.error('Test failed:', e);
    } finally {
        serverProcess.kill();
    }
}

verify();
