<?php

namespace Altum\Controllers;

defined('ALTUMCODE') || die();

require_once APP_PATH . 'controllers/ToolsProUnitConverter.php';

class ToolsSpeedConverter extends ToolsProUnitConverter {
    public string $converter_category = 'speed_converter_tools';
    public string $converter_units_file = 'speed_converter_units.php';
}
