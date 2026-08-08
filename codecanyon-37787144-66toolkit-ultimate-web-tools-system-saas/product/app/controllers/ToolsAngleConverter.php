<?php

namespace Altum\Controllers;

defined('ALTUMCODE') || die();

require_once APP_PATH . 'controllers/ToolsProUnitConverter.php';

class ToolsAngleConverter extends ToolsProUnitConverter {
    public string $converter_category = 'angle_converter_tools';
    public string $converter_units_file = 'angle_converter_units.php';
}
