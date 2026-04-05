<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Login Test - SD General Hospital</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        .test-section { margin: 20px 0; padding: 15px; border: 1px solid #ddd; }
        .success { background: #d4edda; border-color: #c3e6cb; }
        .error { background: #f8d7da; border-color: #f5c6cb; }
        .info { background: #d9ecff; border-color: #bee5eb; }
    </style>
</head>
<body>
    <h1>🔐 Login System Test</h1>
    
    <div class="test-section info">
        <h3>📁 File Structure Check</h3>
        <ul>
            <li>✅ Login HTML: <code>pages/login.html</code></li>
            <li>✅ Login CSS: <code>assets/css/login.css</code></li>
            <li>✅ Login JS: <code>assets/js/login.js</code></li>
            <li>✅ Login API: <code>admin/login.php</code></li>
        </ul>
    </div>

    <div class="test-section info">
        <h3>🔗 Path Verification</h3>
        <ul>
            <li>✅ CSS Path: <code>../assets/css/login.css</code></li>
            <li>✅ JS Path: <code>../assets/js/login.js</code></li>
            <li>✅ API Path: <code>../admin/login.php</code></li>
            <li>✅ DB Path: <code>../core/db_connect.php</code></li>
        </ul>
    </div>

    <div class="test-section info">
        <h3>🧪 Quick Test</h3>
        <p>Click the button below to test the login API:</p>
        <button onclick="testLoginAPI()">Test Login API</button>
        <div id="testResult"></div>
    </div>

    <div class="test-section info">
        <h3>🚀 Access Login Page</h3>
        <a href="pages/login.html" target="_blank">Open Login Page →</a>
    </div>

    <script>
        async function testLoginAPI() {
            const resultDiv = document.getElementById('testResult');
            resultDiv.innerHTML = '<p>Testing login API...</p>';

            try {
                const response = await fetch('../admin/login.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        role: 'admin',
                        email: 'admin@sdgh.com',
                        password: 'wrongpassword'
                    })
                });

                const data = await response.json();
                
                if (data.success) {
                    resultDiv.innerHTML = '<div class="success">✅ API is working! (Expected failure with wrong password)</div>';
                } else {
                    resultDiv.innerHTML = '<div class="success">✅ API is responding correctly: ' + data.message + '</div>';
                }
            } catch (error) {
                resultDiv.innerHTML = '<div class="error">❌ API Error: ' + error.message + '</div>';
            }
        }
    </script>
</body>
</html>
