<?php

namespace Altum\Controllers;

defined('ALTUMCODE') || die();

require_once APP_PATH . 'controllers/ToolsProUnitConverter.php';

class ToolsFrequencyConverter extends ToolsProUnitConverter {
    public string $converter_category = 'frequency_converter_tools';
    public string $converter_units_file = 'frequency_converter_units.php';
}
