<?php

namespace Altum\Controllers;

defined('ALTUMCODE') || die();

require_once APP_PATH . 'controllers/ToolsProUnitConverter.php';

class ToolsTorqueConverter extends ToolsProUnitConverter {
    public string $converter_category = 'torque_converter_tools';
    public string $converter_units_file = 'torque_converter_units.php';
}
