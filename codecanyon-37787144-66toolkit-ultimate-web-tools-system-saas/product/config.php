<?php

/* Configuration of the site */
define('DATABASE_SERVER',   'db');
define('DATABASE_USERNAME', 'root');
define('DATABASE_PASSWORD', 'root');
define('DATABASE_NAME',     'app');
define('SITE_URL',          (isset($_SERVER['HTTP_HOST']) ? (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? $_SERVER['REQUEST_SCHEME'] ?? 'http') . '://' . $_SERVER['HTTP_HOST'] . '/') : 'http://localhost/'));

/* Auto-initialize database tables from schema.sql if empty */
if (file_exists(__DIR__ . '/schema.sql')) {
    try {
        $mysqli = @new mysqli(DATABASE_SERVER, DATABASE_USERNAME, DATABASE_PASSWORD, DATABASE_NAME);
        if (!$mysqli->connect_error) {
            $table_check = $mysqli->query("SHOW TABLES LIKE 'settings'");
            if ($table_check && $table_check->num_rows === 0) {
                $sql_content = file_get_contents(__DIR__ . '/schema.sql');
                $mysqli->multi_query($sql_content);
                while ($mysqli->more_results() && $mysqli->next_result()) {;}
            }
            $mysqli->close();
        }
    } catch (\Throwable $t) {}
}



/* Cache driver */
define('CACHE_DRIVER', 'files'); // Available values: files, redis, apcu

/* Only modify this if you want to use redis for caching instead of the default file system caching */
define('REDIS_IS_ENABLED', 0);
define('REDIS_SOCKET_PATH', null);
define('REDIS_HOST', '127.0.0.1');
define('REDIS_PORT', 6379);
define('REDIS_PASSWORD', '');
define('REDIS_DATABASE', 0);
define('REDIS_TIMEOUT', 2);
define('REDIS_PREFIX', null);
