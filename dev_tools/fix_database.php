<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Fix Database - SD General Hospital</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .btn {
            background: #007bff;
            color: white;
            padding: 12px 24px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            margin: 10px 5px;
        }
        .btn:hover {
            background: #0056b3;
        }
        .btn.success {
            background: #28a745;
        }
        .btn.success:hover {
            background: #1e7e34;
        }
        .result {
            margin-top: 20px;
            padding: 15px;
            border-radius: 5px;
            white-space: pre-wrap;
            font-family: monospace;
            background: #f8f9fa;
            border: 1px solid #dee2e6;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border-color: #f5c6cb;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border-color: #c3e6cb;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔧 Database Fix Tool</h1>
        <p>This tool will create the missing tables (billing, inventory, contact_messages) and add sample data.</p>
        
        <button class="btn" onclick="createMissingTables()">🛠️ Create Missing Tables</button>
        <button class="btn" onclick="testSystem()">🧪 Test System</button>
        <button class="btn success" onclick="window.location.href='index.html'">🏠 Go to Homepage</button>
        
        <div id="result" class="result"></div>
    </div>

    <script>
        async function createMissingTables() {
            const resultDiv = document.getElementById('result');
            resultDiv.textContent = 'Creating missing tables...';
            
            try {
                const response = await fetch('create_missing_tables.php');
                const data = await response.json();
                
                if (data.success) {
                    resultDiv.className = 'result success';
                    resultDiv.textContent = `✅ Success!\n\nTables created: ${data.created_tables.join(', ')}\n\nMessage: ${data.message}`;
                } else {
                    resultDiv.className = 'result error';
                    resultDiv.textContent = `❌ Error!\n\n${data.errors.join('\n')}`;
                }
            } catch (error) {
                resultDiv.className = 'result error';
                resultDiv.textContent = `❌ Network Error: ${error.message}`;
            }
        }

        async function testSystem() {
            const resultDiv = document.getElementById('result');
            resultDiv.textContent = 'Testing system...';
            
            try {
                const response = await fetch('comprehensive_test.php');
                const data = await response.json();
                
                resultDiv.className = 'result';
                resultDiv.textContent = JSON.stringify(data, null, 2);
            } catch (error) {
                resultDiv.className = 'result error';
                resultDiv.textContent = `❌ Test Error: ${error.message}`;
            }
        }

        // Auto-run test on page load
        window.addEventListener('load', () => {
            setTimeout(testSystem, 500);
        });
    </script>
</body>
</html>
