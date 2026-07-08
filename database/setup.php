<?php
/**
 * Bloom & Blossom Database Setup Wizard
 * Initializes the MySQL database by reading schema.sql
 */

$statusMessage = '';
$statusClass = '';

// Default values
$db_host = '127.0.0.1';
$db_port = '3306'; // Default MySQL port (WampServer sometimes uses 3308)
$db_user = 'root';
$db_pass = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $db_host = $_POST['db_host'] ?? '127.0.0.1';
    $db_port = $_POST['db_port'] ?? '3306';
    $db_user = $_POST['db_user'] ?? 'root';
    $db_pass = $_POST['db_pass'] ?? '';

    try {
        // 1. Establish connection to MySQL server
        $dsn = "mysql:host=$db_host;port=$db_port;charset=utf8mb4";
        $pdo = new PDO($dsn, $db_user, $db_pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]);

        // 2. Read schema.sql file
        $schemaPath = __DIR__ . '/schema.sql';
        if (!file_exists($schemaPath)) {
            throw new Exception("schema.sql file not found in " . dirname($schemaPath));
        }

        $sql = file_get_contents($schemaPath);

        // Remove comments
        $sql = preg_replace('/--.*\n/', '', $sql);
        
        // Split SQL statements by semicolon
        // Simple splitter (works fine for our schema.sql which has no semicolons inside strings)
        $queries = array_filter(array_map('trim', explode(';', $sql)));

        // 3. Execute queries one by one
        $executedCount = 0;
        foreach ($queries as $query) {
            if (!empty($query)) {
                $pdo->exec($query);
                $executedCount++;
            }
        }

        $statusMessage = "Database setup completed successfully! Created database 'Blossom Database' and executed $executedCount SQL queries/seeds.";
        $statusClass = "success";

    } catch (PDOException $e) {
        $statusMessage = "Database Connection Failed: " . $e->getMessage() . " (Verify your MySQL Port. WampServer often runs MySQL on port 3306 or 3308)";
        $statusClass = "error";
    } catch (Exception $e) {
        $statusMessage = "Setup Error: " . $e->getMessage();
        $statusClass = "error";
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Database Setup Wizard - Bloom & Blossom</title>
    <style>
        :root {
            --color-primary: #1E3A2F;
            --color-secondary: #FDF9F7;
            --color-accent: #FCBDB6;
            --color-text: #2D3A34;
            --color-card-bg: #FFFFFF;
            --border-radius-md: 16px;
            --border-radius-sm: 8px;
            --shadow-md: 0 8px 30px rgba(0, 0, 0, 0.05);
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: var(--color-secondary);
            color: var(--color-text);
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            padding: 2rem;
        }

        .setup-card {
            background-color: var(--color-card-bg);
            border-radius: var(--border-radius-md);
            box-shadow: var(--shadow-md);
            width: 100%;
            max-width: 500px;
            overflow: hidden;
            border: 1px solid rgba(30, 58, 47, 0.05);
        }

        .header-banner {
            background-color: var(--color-primary);
            color: white;
            padding: 2.5rem 2rem;
            text-align: center;
        }

        .header-banner h1 {
            font-size: 1.8rem;
            font-weight: 500;
            margin-bottom: 0.5rem;
        }

        .header-banner p {
            font-size: 0.9rem;
            opacity: 0.8;
        }

        .content {
            padding: 2.2rem 2rem;
        }

        .alert {
            padding: 1rem;
            border-radius: var(--border-radius-sm);
            font-size: 0.9rem;
            margin-bottom: 1.5rem;
            line-height: 1.4;
        }

        .alert.success {
            background-color: #e8f5e9;
            color: #2e7d32;
            border: 1px solid #c8e6c9;
        }

        .alert.error {
            background-color: #ffebee;
            color: #c62828;
            border: 1px solid #ffcdd2;
        }

        .form-group {
            margin-bottom: 1.2rem;
            display: flex;
            flex-direction: column;
            gap: 0.4rem;
        }

        .form-label {
            font-size: 0.75rem;
            font-weight: 700;
            color: var(--color-primary);
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .form-input {
            width: 100%;
            background-color: #FDF1EE;
            border: 1.5px solid rgba(30, 58, 47, 0.05);
            border-radius: var(--border-radius-sm);
            padding: 0.8rem 1rem;
            font-size: 0.95rem;
            color: var(--color-primary);
            outline: none;
        }

        .form-input:focus {
            border-color: var(--color-primary);
            background-color: white;
        }

        .btn-submit {
            display: block;
            width: 100%;
            background-color: var(--color-primary);
            color: white;
            border: none;
            padding: 0.9rem;
            font-size: 0.95rem;
            font-weight: 600;
            border-radius: var(--border-radius-sm);
            cursor: pointer;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-top: 1.5rem;
            transition: all 0.3s ease;
        }

        .btn-submit:hover {
            background-color: #2c5344;
            transform: translateY(-2px);
        }

        .btn-submit:active {
            transform: translateY(0);
        }

        .help-text {
            font-size: 0.8rem;
            color: #7A8580;
            margin-top: 1.5rem;
            text-align: center;
        }
    </style>
</head>
<body>

    <div class="setup-card">
        <div class="header-banner">
            <h1>Database Setup Wizard</h1>
            <p>Configure and initialize Bloom & Blossom SQL DB</p>
        </div>

        <div class="content">
            <?php if (!empty($statusMessage)): ?>
                <div class="alert <?php echo $statusClass; ?>">
                    <?php echo htmlspecialchars($statusMessage); ?>
                </div>
            <?php endif; ?>

            <form method="POST" action="">
                <div class="form-group">
                    <label class="form-label" for="db_host">MySQL Host</label>
                    <input type="text" id="db_host" name="db_host" class="form-input" value="<?php echo htmlspecialchars($db_host); ?>" required>
                </div>

                <div class="form-group">
                    <label class="form-label" for="db_port">MySQL Port</label>
                    <input type="text" id="db_port" name="db_port" class="form-input" value="<?php echo htmlspecialchars($db_port); ?>" required placeholder="e.g. 3306 or 3308">
                </div>

                <div class="form-group">
                    <label class="form-label" for="db_user">Username</label>
                    <input type="text" id="db_user" name="db_user" class="form-input" value="<?php echo htmlspecialchars($db_user); ?>" required>
                </div>

                <div class="form-group">
                    <label class="form-label" for="db_pass">Password</label>
                    <input type="password" id="db_pass" name="db_pass" class="form-input" value="<?php echo htmlspecialchars($db_pass); ?>" placeholder="Leave blank if empty">
                </div>

                <button type="submit" class="btn-submit">Initialize Database</button>
            </form>

            <p class="help-text">Reads and executes database/schema.sql</p>
        </div>
    </div>

</body>
</html>
