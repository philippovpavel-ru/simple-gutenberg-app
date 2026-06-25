<?php
/**
 * Plugin Name: Simple Gutenberg App
 *
 */
 
function my_admin_menu() {
    // Create a new admin page for our app.
    add_menu_page(
        __( 'Simple Gutenberg app', 'gutenberg' ),
        __( 'Simple Gutenberg app', 'gutenberg' ),
        'manage_options',
        'simple-gutenberg-app',
        function () {
            echo '
            <h2>Pages</h2>
            <div id="simple-gutenberg-app"></div>
        ';
        },
        'dashicons-schedule',
        3
    );
}
 
add_action( 'admin_menu', 'my_admin_menu' );
 
function load_custom_wp_admin_scripts( $hook ) {
    // Load only on ?page=simple-gutenberg-app.
    if ( 'toplevel_page_simple-gutenberg-app' !== $hook ) {
        return;
    }
 
    // Load the required WordPress packages.
 
    // Automatically load imported dependencies and assets version.
    $asset_file = include plugin_dir_path( __FILE__ ) . 'build/index.asset.php';
 
    // Enqueue CSS dependencies.
    foreach ( $asset_file['dependencies'] as $style ) {
        wp_enqueue_style( $style );
    }
 
    // Load our app.js.
    wp_register_script(
        'simple-gutenberg-app',
        plugins_url( 'build/index.js', __FILE__ ),
        $asset_file['dependencies'],
        $asset_file['version']
    );
    wp_enqueue_script( 'simple-gutenberg-app' );
 
    // Load our style.css.
    wp_register_style(
        'simple-gutenberg-app',
        plugins_url( 'style.css', __FILE__ ),
        array(),
        $asset_file['version']
    );
    wp_enqueue_style( 'simple-gutenberg-app' );
}
 
add_action( 'admin_enqueue_scripts', 'load_custom_wp_admin_scripts' );