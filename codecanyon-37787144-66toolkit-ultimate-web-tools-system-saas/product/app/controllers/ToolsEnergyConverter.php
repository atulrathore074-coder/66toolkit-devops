<?php

namespace Altum\Controllers;

defined('ALTUMCODE') || die();

require_once APP_PATH . 'controllers/ToolsProUnitConverter.php';

class ToolsEnergyConverter extends ToolsProUnitConverter {
    public string $converter_category = 'energy_converter_tools';
    public string $converter_units_file = 'energy_converter_units.php';
}
