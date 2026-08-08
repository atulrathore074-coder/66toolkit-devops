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

namespace Altum\Controllers;

use Altum\Alerts;
use Altum\Meta;
use Altum\Router;
use Altum\Title;

defined('ALTUMCODE') || die();

abstract class ToolsProUnitConverter extends Controller {
    public string $converter_category;
    public string $converter_units_file;

    public function index() {
        $url = $this->params[0];

        if(str_contains($url, '_to_')) {
            header('Location: ' . url(str_replace('_', '-', $url)), true, 301); die();
        }

        $tool_key = str_replace('-', '_', $url);

        /* Process the URL */
        $exploded = explode('-to-', $url);
        $from = str_replace('-', '_', $exploded[0]);
        $to = str_replace('-', '_', $exploded[1]);

        /* Process everything else */
        if(!settings()->tools->available_tools->{$tool_key}) {
            throw_404();
        }

        if(!$this->user->plan_settings->enabled_tools->{$tool_key}) {
            Alerts::add_error(l('global.info_message.plan_feature_no_access'));
            redirect();
        }

        if(string_starts_with('tools/', \Altum\Router::$original_request)) {
            redirect(str_replace('_', '-', $tool_key), true, 301);
        }

        /* Detect extra details about the user */
        $whichbrowser = get_whichbrowser();

        /* Add a new view to the page */
        $cookie_name = 't_statistics_' . $tool_key;
        if(!isset($_COOKIE[$cookie_name]) && $whichbrowser->device->type != 'bot') {
            setcookie($cookie_name, (int) true, time()+60*60*24*1);
            db()->onDuplicate(['total_views'], 'id');
            db()->insert('tools_usage', [
                'tool_id' => $tool_key,
                'total_views' => db()->inc(),
            ]);
        }

        $tools_usage = (new \Altum\Models\Tools())->get_tools_usage();

        /* Meta & title */
        Title::set(sprintf(l('tools.tool_title'), sprintf(l('tools.' . $this->converter_category . '.name'), l('tools.' . $from), l('tools.' . $to))), true);
        Meta::set_description(sprintf(l('tools.' . $this->converter_category . '.description'), l('tools.' . $from), l('tools.' . $to)));
        Meta::set_keywords(sprintf(l('tools.' . $this->converter_category . '.meta_keywords'), l('tools.' . $from), l('tools.' . $to)));

        /* Popular tools View */
        $view = new \Altum\View('tools/popular_tools', (array) $this);
        $this->add_view_content('popular_tools', $view->run([
            'tools_usage' => $tools_usage,
            'tools' => Router::$data['tools']
        ]));

        /* Similar tools View */
        $view = new \Altum\View('tools/similar_tools', (array) $this);
        $this->add_view_content('similar_tools', $view->run([
            'tools_usage' => $tools_usage,
            'tool' => $tool_key,
            'tools' => Router::$data['tools'],
        ]));

        /* Ratings View */
        $view = new \Altum\View('tools/ratings', (array) $this);
        $this->add_view_content('ratings', $view->run([
            'tools_usage' => $tools_usage,
            'tool_id' => $tool_key,
        ]));

        /* Extra content View */
        $view = new \Altum\View('tools/extra_content', (array) $this);
        $this->add_view_content('extra_content', $view->run([
            'from' => $from,
            'to' => $to,
        ]));

        $data = [
            'tools_usage' => $tools_usage,
            'input' => [],
            'input_fields' => [
                'input' => '1',
                'precision' => '4',
            ]
        ];

        if(empty($_POST) && isset($_GET['submit'])) {
            foreach($data['input_fields'] as $field_key => $field_default_value) {
                $_POST[$field_key] = $_GET[$field_key] ?? $field_default_value;
            }
        }

        if(!empty($_POST)) {
            $_POST['input'] = (float) $_POST['input'];
            $_POST['precision'] = max(0, min(12, (int) $_POST['precision']));

            /* Check for any errors */
            $required_fields = ['input'];
            foreach($required_fields as $field) {
                if(!isset($_POST[$field]) || trim($_POST[$field]) === '') {
                    Alerts::add_field_error($field, l('global.error_message.empty_field'));
                }
            }

            if(!\Altum\Csrf::check()) {
                Alerts::add_error(l('global.error_message.invalid_csrf_token'));
            }

            if(!Alerts::has_field_errors() && !Alerts::has_errors()) {
                $data['result'] = nr($this->convert_data_units($from, $to, $_POST['input']), $_POST['precision']);

                foreach($data['input_fields'] as $field_key => $field_default_value) {
                    $data['input'][$field_key] = $_POST[$field_key] ?? $field_default_value;
                }

                (new \Altum\Models\Tools())->process_usage($tool_key, $data['input']);

                /* Meta & title */
                Title::set(sprintf(l('tools.tool_title'), sprintf(l('tools.' . $this->converter_category . '.submission'), $data['input']['input'], l('tools.' . $from), l('tools.' . $to))), true);
                Meta::set_canonical_url(url($url) . '?' . http_build_query((array) $data['input']));
            }
        }

        $values = [];
        foreach($data['input_fields'] as $field_key => $field_default_value) {
            $values[$field_key] = $_POST[$field_key] ?? $_GET[$field_key] ?? $field_default_value;
        }

        /* Conversion table */
        $data['table'] = [];
        foreach(['0.001', '0.01', '0.1', '1', '2', '3', '5', '10', '20', '30', '50', '100', '1000'] as $value) {
            $data['table'][$value] = nr($this->convert_data_units($from, $to, $value), 8, false);
        }

        /* Prepare the view */
        $data['values'] = $values;
        $data['from'] = $from;
        $data['to'] = $to;
        $data['tool'] = $tool_key;
        $data['converter_category'] = $this->converter_category;

        $view = new \Altum\View(\Altum\Plugin::get('pro-tools')->path . 'views/tools/pro_unit_converter', (array) $this, true);

        $this->add_view_content('content', $view->run($data));
    }

    private function convert_data_units($from, $to, $value) {
        $units_to_base = require \Altum\Plugin::get('pro-tools')->path . 'includes/tools/' . $this->converter_units_file;

        $value_in_base = $value * $units_to_base[$from];

        return $value_in_base / $units_to_base[$to];
    }
}
