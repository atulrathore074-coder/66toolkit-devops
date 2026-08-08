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

class ToolsPdf extends Controller {

    public function index() {
        $url = $this->params[0] ?? null;

        if(!$url) {
            redirect();
        }

        if(isset($this->params[1])) {
            throw_404();
        }

        if(str_contains($url, '_')) {
            header('Location: ' . url(str_replace('_', '-', $url)), true, 301); die();
        }

        $tool_key = str_replace('-', '_', $url);

        if(!isset(Router::$data['tools'][$tool_key]) || (Router::$data['tools'][$tool_key]['category'] ?? null) != 'pdf_tools') {
            throw_404();
        }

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
        Title::set(sprintf(l('tools.tool_title'), l('tools.' . $tool_key . '.name')), true);
        Meta::set_description(l('tools.' . $tool_key . '.description'));
        Meta::set_keywords(l('tools.' . $tool_key . '.meta_keywords'));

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
            'tool' => $tool_key,
        ]));

        $data = [
            'tools_usage' => $tools_usage,
            'tool' => $tool_key,
        ];

        $view = new \Altum\View(\Altum\Plugin::get('pdf-tools')->path . 'views/tools/pdf_tool', (array) $this, true);

        $this->add_view_content('content', $view->run($data));
    }
}
