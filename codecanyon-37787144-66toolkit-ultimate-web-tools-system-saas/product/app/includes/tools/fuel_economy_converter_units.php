<?php
/*
 * Copyright (c) 2026 AltumCode (https://altumcode.com/)
 *
 * This software is licensed exclusively by AltumCode and is sold only via https://altumcode.com/.
 * Unauthorized distribution, modification, or use of this software without a valid license is not permitted and may be subject to applicable legal actions.
 *
 * 🌍 View all other existing AltumCode projects via https://altumcode.com/
 * 📧 Get in touch for support or general queries via https://altumcode.com/contact
 * 📤 Download the latest version via https://altumcode.com/downloads
 *
 * 🐦 X/Twitter: https://x.com/AltumCode
 * 📘 Facebook: https://facebook.com/altumcode
 * 📸 Instagram: https://instagram.com/altumcode
 */

defined('ALTUMCODE') || die();

return [
    'kilometers_per_liter' => [
        'type' => 'distance_per_volume',
        'factor' => 1,
    ],
    'miles_per_gallon_us' => [
        'type' => 'distance_per_volume',
        'factor' => 1.609344 / 3.785411784,
    ],
    'miles_per_gallon_uk' => [
        'type' => 'distance_per_volume',
        'factor' => 1.609344 / 4.54609,
    ],
    'miles_per_liter' => [
        'type' => 'distance_per_volume',
        'factor' => 1.609344,
    ],
    'liters_per_100_kilometers' => [
        'type' => 'volume_per_distance',
        'factor' => 100,
    ],
    'gallons_us_per_100_miles' => [
        'type' => 'volume_per_distance',
        'factor' => 100 * 1.609344 / 3.785411784,
    ],
    'gallons_uk_per_100_miles' => [
        'type' => 'volume_per_distance',
        'factor' => 100 * 1.609344 / 4.54609,
    ],
];
