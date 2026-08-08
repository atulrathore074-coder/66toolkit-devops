<?php
/*
 * Copyright (c) 2025 AltumCode (https://altumcode.com/)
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

namespace Altum;

defined('ALTUMCODE') || die();

class CustomHooks {

    public static function return_default_user_preferences() {
        return [
            'white_label_title' => '',
            'white_label_footer_description' => '',
            'white_label_remove_socials' => false,
            'white_label_remove_footer_links' => false,
            'white_label_logo_light' => null,
            'white_label_logo_dark' => null,
            'white_label_favicon' => null,
            'default_results_per_page' => settings()->main->default_results_per_page,
            'default_order_type' => settings()->main->default_order_type,
            'projects_default_order_by' => 'project_id',
            'signatures_default_order_by' => 'signature_id',
        ];
    }

    public static function user_initiate_registration($data = []) {

    }

    public static function user_finished_registration($data = []) {

    }

    public static function user_delete($data = []) {

        /* Delete the potentially uploaded user avatar */
        if($data['user']->avatar) {
            Uploads::delete_uploaded_file($data['user']->avatar, 'users');
        }

        /* Delete the potentially uploaded files on preference settings */
        if($data['user']->preferences->white_label_logo_light) {
            Uploads::delete_uploaded_file($data['user']->preferences->white_label_logo_light, 'users');
        }

        if($data['user']->preferences->white_label_logo_dark) {
            Uploads::delete_uploaded_file($data['user']->preferences->white_label_logo_dark, 'users');
        }

        if($data['user']->preferences->white_label_favicon) {
            Uploads::delete_uploaded_file($data['user']->preferences->white_label_favicon, 'users');
        }

        $user_id = $data['user']->user_id;
    }

    public static function user_payment_finished($data = []) {
        extract($data);
    }

    public static function generate_language_prefixes_to_skip($data = []) {

        $prefixes = [];

        /* Base features */
        if(!empty(settings()->main->index_url)) {
            $prefixes = array_merge($prefixes, ['index.']);
        }

        if(!settings()->email_notifications->contact) {
            $prefixes = array_merge($prefixes, ['contact.']);
        }

        if(!settings()->main->api_is_enabled) {
            $prefixes = array_merge($prefixes, ['api.', 'api_documentation.', 'account_api.', 'api_key_regenerate_modal.']);
        }

        if(!settings()->internal_notifications->admins_is_enabled) {
            $prefixes = array_merge($prefixes, ['global.notifications.']);
        }

        if(!settings()->internal_notifications->users_is_enabled) {
            $prefixes = array_merge($prefixes, ['internal_notifications.']);
        }

        if(!settings()->cookie_consent->is_enabled) {
            $prefixes = array_merge($prefixes, ['global.cookie_consent.']);
        }

        if(!settings()->ads->ad_blocker_detector_is_enabled){
            $prefixes = array_merge($prefixes, ['ad_blocker_detector_modal.']);
        }

        if(!settings()->content->blog_is_enabled) {
            $prefixes = array_merge($prefixes, ['blog.']);
        }

        if(!settings()->content->pages_is_enabled) {
            $prefixes = array_merge($prefixes, ['page.', 'pages.']);
        }

        if(!settings()->main->maintenance_is_enabled) {
            $prefixes = array_merge($prefixes, ['maintenance.']);
        }

        if(!settings()->users->register_is_enabled) {
            $prefixes = array_merge($prefixes, ['register.']);
        }

        if(!settings()->users->email_confirmation) {
            $prefixes = array_merge($prefixes, ['resend_activation.', 'sent_activation.']);
        }

		if(!settings()->content->broadcasts_is_enabled) {
			$prefixes = array_merge($prefixes, ['unsubscribe.',]);
		}

        if(!settings()->users->user_deletion_reminder) {
            $prefixes = array_merge($prefixes, ['global.emails.user_deletion_reminder.',]);
        }

        if(!settings()->users->auto_delete_inactive_users) {
            $prefixes = array_merge($prefixes, ['global.emails.auto_delete_inactive_users.',]);
        }

        /* Extended license */
        if(!settings()->payment->is_enabled) {
            $prefixes = array_merge($prefixes, ['plan.', 'pay.', 'pay_thank_you.', 'account_payments.', 'global.emails.user_payment.', 'global.emails.user_payment_cancelled.', 'account_plan.cancel.']);
        }

        if(!settings()->payment->is_enabled || !settings()->payment->taxes_and_billing_is_enabled) {
            $prefixes = array_merge($prefixes, ['pay_billing.']);
        }

        if(!settings()->payment->is_enabled || !settings()->payment->codes_is_enabled) {
            $prefixes = array_merge($prefixes, ['account_redeem_code.']);
        }

        if(!settings()->payment->is_enabled || !settings()->payment->invoice_is_enabled) {
            $prefixes = array_merge($prefixes, ['invoice.', 'credit_notes.']);
        }

		if(!settings()->payment->user_plan_expiry_reminder) {
			$prefixes = array_merge($prefixes, ['global.emails.user_plan_expiry_reminder.']);
		}

		if(!settings()->payment->user_plan_expiry_checker_is_enabled) {
			$prefixes = array_merge($prefixes, ['global.emails.user_plan_expired.']);
		}

		if(!settings()->users->auto_delete_inactive_users) {
			$prefixes = array_merge($prefixes, ['global.users.user_deletion_reminder.', 'global.emails.auto_delete_inactive_users.']);
		}

		if(!settings()->email_notifications->new_user) {
			$prefixes = array_merge($prefixes, ['global.emails.admin_new_user_notification.']);
		}

		if(!settings()->email_notifications->delete_user) {
			$prefixes = array_merge($prefixes, ['global.emails.admin_delete_user_notification.']);
		}

		if(!settings()->email_notifications->new_payment) {
			$prefixes = array_merge($prefixes, ['global.emails.admin_new_payment_notification.']);
		}

		if(!settings()->email_notifications->new_code_redeemed) {
			$prefixes = array_merge($prefixes, ['global.emails.admin_new_code_redeemed_notification.']);
		}

		if(!settings()->email_notifications->new_affiliate_withdrawal) {
			$prefixes = array_merge($prefixes, ['global.emails.admin_new_affiliate_withdrawal_notification.']);
		}

		if(!settings()->email_notifications->contact) {
			$prefixes = array_merge($prefixes, ['global.emails.admin_contact.']);
		}

		if(!settings()->users->welcome_email_is_enabled) {
			$prefixes = array_merge($prefixes, ['global.emails.user_welcome']);
		}

		if(!settings()->users->email_confirmation) {
			$prefixes = array_merge($prefixes, ['global.emails.user_activation.', 'global.emails.user_pending_email.']);
		}

        if(!settings()->main->white_labeling_is_enabled) {
            $prefixes = array_merge($prefixes, ['account_preferences.white_label']);
        }


        /* Plugins */
        if(!\Altum\Plugin::is_active('pwa') || !settings()->pwa->is_enabled) {
            $prefixes = array_merge($prefixes, ['pwa_install.']);
        }

        if(!\Altum\Plugin::is_active('push-notifications') || !settings()->push_notifications->is_enabled) {
            $prefixes = array_merge($prefixes, ['push_notifications_modal.']);
        }

        if(!\Altum\Plugin::is_active('teams')) {
            $prefixes = array_merge($prefixes, [
                'teams.',
                'team.',
                'team_create.',
                'team_update.',
                'team_members.',
                'team_member_create.',
                'team_member_update.',
                'teams_member.',
                'teams_member_delete_modal.',
                'teams_member_join_modal.',
                'teams_member_login_modal.',
                'global.emails.team_member_create',
                'teams_system.',
                'global.team_delegate_'
            ]);
        }

        if(!\Altum\Plugin::is_active('affiliate') || (\Altum\Plugin::is_active('affiliate') && !settings()->affiliate->is_enabled)) {
            $prefixes = array_merge($prefixes, ['referrals.', 'affiliate.', 'global.emails.user_affiliate_withdrawal_approved.']);
        }

        /* Per product features */
        if(!\Altum\Plugin::is_active('email-signatures') || !settings()->signatures->is_enabled) {
            $prefixes = array_merge($prefixes, ['signatures.', 'signature_update.', 'signature_create.']);
        }

        if(!settings()->tools->projects_is_enabled) {
            $prefixes = array_merge($prefixes, ['projects.', 'project_create.', 'project_update.']);
        }

        /* Tools */
        $tools = require APP_PATH . 'includes/tools/tools.php';

        foreach($tools as $tool_id => $tool) {
            if(!settings()->tools->available_tools->{$tool_id}) {
                $prefixes[] = 'tools.' . $tool_id . '.';
            }
        }

        $converter_tool_categories_units = [
            'data_converter_tools' => APP_PATH . 'includes/tools/data_converter_units.php',
            'time_converter_tools' => APP_PATH . 'includes/tools/time_converter_units.php',
            'color_converter_tools' => APP_PATH . 'includes/tools/color_converter_units.php',
            'fuel_economy_converter_tools' => APP_PATH . 'includes/tools/fuel_economy_converter_units.php',
            'image_manipulation_tools' => ['png', 'jpg', 'bmp', 'ico', 'gif', 'webp', 'heic', 'avif', 'tiff', 'tga'],
            'length_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/length_converter_units.php',
            'weight_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/weight_converter_units.php',
            'volume_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/volume_converter_units.php',
            'area_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/area_converter_units.php',
            'force_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/force_converter_units.php',
            'pressure_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/pressure_converter_units.php',
            'energy_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/energy_converter_units.php',
            'power_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/power_converter_units.php',
            'speed_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/speed_converter_units.php',
            'frequency_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/frequency_converter_units.php',
            'angle_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/angle_converter_units.php',
            'torque_converter_tools' => PLUGINS_PATH . 'pro-tools/includes/tools/torque_converter_units.php',
        ];

        foreach($converter_tool_categories_units as $tool_category => $units_source) {
            $units = is_array($units_source) ? $units_source : (file_exists($units_source) ? array_keys(require $units_source) : []);
            $enabled_units = [];

            foreach($tools as $tool_id => $tool) {
                if(($tool['category'] ?? null) != $tool_category) continue;
                if(!settings()->tools->available_tools->{$tool_id}) continue;
                if(!str_contains($tool_id, '_to_')) continue;

                [$from, $to] = explode('_to_', $tool_id, 2);
                $enabled_units[$from] = true;
                $enabled_units[$to] = true;
            }

            foreach($units as $unit) {
                if(!isset($enabled_units[$unit])) {
                    $prefixes[] = 'tools.' . $unit;
                }
            }

            if(empty($enabled_units)) {
                foreach(['name', 'description', 'meta_keywords', 'extra_content', 'submission'] as $key) {
                    $prefixes[] = 'tools.' . $tool_category . '.' . $key;
                }
            }
        }

        if(!settings()->tools->categories_pages_is_enabled) {
            $prefixes = array_merge($prefixes, ['tools_categories.']);
        }

        if(!settings()->tools->extra_content_is_enabled) {
            $prefixes[] = 'tools.extra_content';

            foreach($tools as $tool_id => $tool) {
                $prefixes[] = 'tools.' . $tool_id . '.extra_content';
            }

            foreach([
                'data_converter_tools',
                'length_converter_tools',
                'weight_converter_tools',
                'volume_converter_tools',
                'area_converter_tools',
                'force_converter_tools',
                'pressure_converter_tools',
                'energy_converter_tools',
                'power_converter_tools',
                'speed_converter_tools',
                'frequency_converter_tools',
                'angle_converter_tools',
                'torque_converter_tools',
                'time_converter_tools',
                'color_converter_tools',
                'fuel_economy_converter_tools',
                'image_manipulation_tools',
                'pdf_tools',
            ] as $tool_category) {
                $prefixes[] = 'tools.' . $tool_category . '.extra_content';
            }
        }

        if(!settings()->tools->share_is_enabled) {
            $prefixes[] = 'tools.share';
        }

        if(!settings()->tools->similar_widget_is_enabled) {
            $prefixes[] = 'tools.similar_tools';
        }

        if(!settings()->tools->views_is_enabled) {
            $prefixes[] = 'tools.total_views';
        }

        if(!settings()->tools->submissions_is_enabled && !settings()->tools->last_submissions_is_enabled) {
            $prefixes[] = 'tools.total_submissions';
        }

        if(!settings()->tools->last_submissions_is_enabled) {
            $prefixes[] = 'tools.last_submissions';
        }

        if(!settings()->tools->ratings_is_enabled) {
            $prefixes[] = 'tools.rating';
        }

        if(!\Altum\Plugin::is_active('pro-tools')) {
            $pro_tool_categories = [
                'length_converter_tools',
                'weight_converter_tools',
                'volume_converter_tools',
                'area_converter_tools',
                'force_converter_tools',
                'pressure_converter_tools',
                'energy_converter_tools',
                'power_converter_tools',
                'speed_converter_tools',
                'frequency_converter_tools',
                'angle_converter_tools',
                'torque_converter_tools',
            ];

            foreach($pro_tool_categories as $tool_category) {
                $prefixes[] = 'tools.' . $tool_category;
            }

            foreach([
                'length_converter_units',
                'weight_converter_units',
                'volume_converter_units',
                'area_converter_units',
                'force_converter_units',
                'pressure_converter_units',
                'energy_converter_units',
                'power_converter_units',
                'speed_converter_units',
                'frequency_converter_units',
                'angle_converter_units',
                'torque_converter_units',
            ] as $units_file) {
                $units_file_path = PLUGINS_PATH . 'pro-tools/includes/tools/' . $units_file . '.php';

                if(file_exists($units_file_path)) {
                    foreach(array_keys(require $units_file_path) as $unit) {
                        $prefixes[] = 'tools.' . $unit;
                    }
                }
            }
        }

        if(!\Altum\Plugin::is_active('pdf-tools')) {
            $prefixes[] = 'tools.pdf_tools';
            $prefixes[] = 'tools.pdf.';

            foreach([
                'merge_pdf',
                'split_pdf',
                'extract_pdf_pages',
                'remove_pdf_pages',
                'reorder_pdf_pages',
                'rotate_pdf_pages',
                'add_pdf_page_numbers',
                'add_text_watermark_to_pdf',
                'add_image_watermark_to_pdf',
                'sign_pdf',
                'add_pdf_attachments',
                'extract_pdf_attachments',
                'protect_pdf_with_password',
                'remove_pdf_password',
                'remove_pdf_metadata',
                'pdf_metadata_viewer',
                'edit_pdf_metadata',
                'pdf_page_counter',
                'pdf_page_size_checker',
                'crop_pdf_pages',
                'resize_pdf_pages',
                'add_blank_pages_to_pdf',
                'remove_blank_pdf_pages',
                'duplicate_pdf_pages',
                'reverse_pdf_pages',
                'flatten_pdf_forms',
                'extract_pdf_text',
                'pdf_to_jpg',
                'pdf_to_png',
                'pdf_to_webp',
                'images_to_pdf',
                'webp_to_pdf',
                'jpg_to_pdf',
                'png_to_pdf',
                'compress_pdf',
                'grayscale_pdf',
                'pdf_selected_pages_to_images',
                'add_pdf_header_footer',
                'add_bates_numbers_to_pdf',
                'add_letterhead_to_pdf',
                'add_pdf_margins',
                'pdf_n_up',
                'pdf_booklet',
                'pdf_contact_sheet',
                'pdf_viewer',
            ] as $tool_id) {
                $prefixes[] = 'tools.' . $tool_id . '.';
            }
        }

        return $prefixes;

    }

    public static function generate_admin_feature_pages_settings_links() {

        $dynamic_page_link_keys = [
            'pages' => [
                'url' => url('admin/settings/content'),
                'name' => l('admin_settings.content.tab')
            ],
            'api-documentation' => [
                'url' => url('admin/settings/main'),
                'name' => l('admin_settings.main.tab')
            ],
            'blog' => [
                'url' => url('admin/settings/content'),
                'name' => l('admin_settings.content.tab')
            ],
            'affiliate' => [
                'url' => url('admin/settings/affiliate'),
                'name' => l('admin_settings.affiliate.tab')
            ],
            'plan' => [
                'url' => url('admin/settings/payment'),
                'name' => l('admin_settings.payment.tab')
            ],
            'dashboard' => [
                'url' => null,
                'name' => null
            ],
            'contact' => [
                'url' => url('admin/settings/email_notifications'),
                'name' => l('admin_settings.email_notifications.tab')
            ],
            'cookie_consent' => [
                'url' => url('admin/settings/cookie_consent'),
                'name' => l('admin_settings.cookie_consent.tab')
            ],
            'push_notifications' => [
                'url' => url('admin/settings/push_notifications'),
                'name' => l('admin_settings.push_notifications.tab')
            ],
        ];

        /* Per product features */

        return $dynamic_page_link_keys;
    }

}
