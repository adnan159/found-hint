<?php
/**
 * Admin asset loading.
 *
 * @package FoundHint
 */

namespace FHINT\Admin;

use FHINT\App\Business\Business;
use FHINT\App\Location\Location;
use FHINT\App\Service\Service;
use FHINT\Libs\Assets;

defined( 'ABSPATH' ) || exit;

/**
 * Enqueues the admin-side React SPA bundle (Vite build) and its Tailwind CSS.
 *
 * Gated on the exact WP-assigned hook suffix for our own top-level page
 * (`toplevel_page_` . Menu::SLUG — the suffix `add_menu_page()` assigns to
 * a top-level page, see Menu.php) so this
 * bundle never appears on any other admin page or the front end.
 * wp_localize_script exposes PHP data to the React app as window.FHINT,
 * read directly by src/admin/store/api/baseApi.js.
 */
class Enqueue {

	/**
	 * Script handle for the admin bundle.
	 */
	const SCRIPT_HANDLE = 'fhint-admin';

	/**
	 * Vite entry point for the admin SPA.
	 */
	const ENTRY = 'src/admin/main.jsx';

	/**
	 * Version of what the app offers other plugins' scripts on
	 * `window.FHINTApp` (src/admin/lib/extensions.js): the places they can
	 * add a component to, and the modules they share with the app
	 * (vite/shared-modules.js). Raised with every addition; nothing released
	 * is removed, so a script needs this to be at least what it was built
	 * for. Such a script depends on SCRIPT_HANDLE.
	 */
	const APP_API = 1;

	/**
	 * window global the React app reads its bootstrap data from.
	 */
	const LOCALIZE_OBJ_NAME = 'FHINT';

	/**
	 * The hook suffix WordPress assigns our top-level page. Kept as a plain
	 * literal (matching Menu::SLUG) rather than a computed constant — PHP
	 * 7.4 constant expressions can't reliably reference another class's
	 * constant across files at compile time.
	 */
	const HOOK_SUFFIX = 'toplevel_page_fhint';

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue' ) );
	}

	/**
	 * Enqueue the admin bundle, only on our own top-level page.
	 *
	 * @param string $hook_suffix Current admin page's hook suffix.
	 * @return void
	 */
	public static function enqueue( $hook_suffix ) {
		if ( self::HOOK_SUFFIX !== $hook_suffix ) {
			return;
		}

		Assets\enqueue_asset(
			FHINT_ASSETS_PATH . 'build/admin',
			self::ENTRY,
			self::script_options()
		);

		wp_localize_script( self::SCRIPT_HANDLE, self::LOCALIZE_OBJ_NAME, self::bootstrap_data() );

		// Without this every __() in the React app silently stays English:
		// WordPress has no way to know which script carries which text
		// domain, so a translation file is loaded for nobody.
		if ( function_exists( 'wp_set_script_translations' ) ) {
			wp_set_script_translations(
				self::SCRIPT_HANDLE,
				'foundhint-local-seo',
				FHINT_PATH . 'languages'
			);
		}

		if ( function_exists( 'wp_enqueue_media' ) ) {
			wp_enqueue_media();
		}
	}

	/**
	 * Vite asset registration options.
	 *
	 * @return array
	 */
	private static function script_options() {
		return array(
			// WordPress's own React (the bundle leaves it out); react-jsx-runtime
			// is why the plugin needs WordPress 6.6.
			'dependencies' => array( 'react', 'react-dom', 'react-jsx-runtime', 'wp-i18n' ),
			'handle'       => self::SCRIPT_HANDLE,
			'in-footer'    => true,
		);
	}

	/**
	 * First-paint bootstrap data for the React app.
	 *
	 * Never put secrets here — it lands in page source.
	 *
	 * `reference` carries the option lists the forms need to render their
	 * selects. They live here rather than in a REST response because they
	 * are static for the request and the same on every screen, so shipping
	 * them with the page avoids a round trip before a form can paint. They
	 * must come from the server rather than being duplicated in JavaScript:
	 * the business type list is filterable (`fhint_business_types`), and a
	 * hardcoded copy would let the form offer a type the server rejects.
	 *
	 * @return array
	 */
	public static function bootstrap_data() {
		$data = array(
			'rest_url'    => rest_url( \FHINT\API::NAMESPACE_NAME . '/' . \FHINT\API::VERSION ),
			'rest_nonce'  => wp_create_nonce( 'wp_rest' ),
			'plugin_url'  => FHINT_URL,
			'version'     => FHINT_VERSION,
			// Where "Get Premium" goes; filterable for a campaign link.
			'upgrade_url' => (string) apply_filters( 'fhint_upgrade_url', 'https://foundhint.com/pricing/' ),
			'reference'   => array(
				'business_types'    => Business::types(),
				'location_statuses' => Location::statuses(),
				'service_statuses'  => Service::statuses(),
				'timezones'         => timezone_identifiers_list(),
				'currency'          => self::default_currency(),
			),
		);

		/**
		 * Filters the first-paint data handed to the admin app as
		 * `window.FHINT`. It is page source: never add a secret.
		 *
		 * Other plugins may add keys of their own. `extensions` lists the
		 * names a plugin's script will register on `window.FHINTApp`, so the
		 * app waits for that script instead of drawing without it. The keys above are the
		 * app's own and are restored if a callback drops or replaces them.
		 *
		 * @param array $data Bootstrap data.
		 */
		$filtered = apply_filters( 'fhint_admin_bootstrap_data', $data );

		return is_array( $filtered ) ? array_merge( $filtered, $data ) : $data;
	}

	/**
	 * A sensible default currency for new services.
	 *
	 * WordPress has no currency setting of its own, so this only offers a
	 * starting point the operator can change; the value is never forced.
	 *
	 * @return string
	 */
	private static function default_currency() {
		if ( function_exists( 'get_woocommerce_currency' ) ) {
			return (string) get_woocommerce_currency();
		}

		return '';
	}
}
