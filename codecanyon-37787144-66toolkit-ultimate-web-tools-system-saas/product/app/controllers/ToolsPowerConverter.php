<?php

namespace Altum\Controllers;

defined('ALTUMCODE') || die();

require_once APP_PATH . 'controllers/ToolsProUnitConverter.php';

class ToolsPowerConverter extends ToolsProUnitConverter {
    public string $converter_category = 'power_converter_tools';
    public string $converter_units_file = 'power_converter_units.php';
}
