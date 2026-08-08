<?php defined('ALTUMCODE') || die() ?>

<?php if(settings()->tools->extra_content_is_enabled): ?>
    <?php if(\Altum\Router::$controller_key == 'tools-data-converter'): ?>
        <?php $extra_content = sprintf(l('tools.data_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-image-manipulation'): ?>
        <?php $extra_content = sprintf(l('tools.image_manipulation_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-length-converter'): ?>
        <?php $extra_content = sprintf(l('tools.length_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-weight-converter'): ?>
        <?php $extra_content = sprintf(l('tools.weight_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-volume-converter'): ?>
        <?php $extra_content = sprintf(l('tools.volume_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-time-converter'): ?>
        <?php $extra_content = sprintf(l('tools.time_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-area-converter'): ?>
        <?php $extra_content = sprintf(l('tools.area_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-force-converter'): ?>
        <?php $extra_content = sprintf(l('tools.force_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-pressure-converter'): ?>
        <?php $extra_content = sprintf(l('tools.pressure_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-energy-converter'): ?>
        <?php $extra_content = sprintf(l('tools.energy_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-power-converter'): ?>
        <?php $extra_content = sprintf(l('tools.power_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-speed-converter'): ?>
        <?php $extra_content = sprintf(l('tools.speed_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-frequency-converter'): ?>
        <?php $extra_content = sprintf(l('tools.frequency_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-angle-converter'): ?>
        <?php $extra_content = sprintf(l('tools.angle_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-torque-converter'): ?>
        <?php $extra_content = sprintf(l('tools.torque_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-color-converter'): ?>
        <?php $extra_content = sprintf(l('tools.color_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php elseif(\Altum\Router::$controller_key == 'tools-fuel-economy-converter'): ?>
        <?php $extra_content = sprintf(l('tools.fuel_economy_converter_tools.extra_content'), l('tools.' . $data->from), l('tools.' . $data->to)) ?>
    <?php else: ?>
        <?php $extra_content = l('tools.' . ($data->tool ?? \Altum\Router::$method) . '.extra_content') ?: l('tools.extra_content') ?>
    <?php endif ?>

    <?php if($extra_content): ?>
    <div class="card mt-5">
        <div class="card-body">
            <?= $extra_content ?>
        </div>
    </div>
    <?php endif ?>
<?php endif ?>


<?php if(settings()->tools->share_is_enabled): ?>
<div class="mt-5">
    <h2 class="small font-weight-bold text-uppercase text-muted mb-3"><i class="fas fa-fw fa-sm fa-share-alt text-primary mr-1"></i> <?= l('tools.share') ?></h2>
    <div class="card">
        <div class="card-body">
            <div class="d-flex align-items-center flex-wrap gap-3">
                <?= include_view(THEME_PATH . 'views/partials/share_buttons.php', ['url' => url(\Altum\Router::$original_request), 'class' => 'btn btn-gray-100', 'copy_to_clipboard' => true]) ?>
            </div>
        </div>
    </div>
</div>
<?php endif ?>


<?php ob_start() ?>
<script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": 1,
                "name": <?= json_encode(l('index.title')) ?>,
                    "item": <?= json_encode(url()) ?>
                },
                {
                    "@type": "ListItem",
                    "position": 2,
                    "name": <?= json_encode(\Altum\Title::$page_title) ?>,
                    "item": <?= json_encode(url(\Altum\Router::$original_request)) ?>
                }
            ]
        }
</script>
<?php \Altum\Event::add_content(ob_get_clean(), 'javascript') ?>
