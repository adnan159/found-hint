<?php
/**
 * The last answer Google gave about a listing's activity.
 *
 * @package FoundHint
 */

namespace FHINT\App\Performance;

use FHINT\App\Google\Performance;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * Holds one listing's last 18 months of daily activity in a transient — no
 * table (docs/DASHBOARD-PLAN.md, decision 4). One Google request fills it;
 * every range the dashboard offers is worked out from it, so switching
 * ranges never calls Google.
 *
 * Kept for TTL; a manual refresh reads again, but not more than once per
 * REFRESH_GAP, because every site on FoundHint Connect shares one Google
 * project's quota. Only ever filled from an admin REST request — never on a
 * front-end page, and there is no background job. Uninstall clears every
 * `fhint_` transient, so nothing is left behind.
 */
class ActivityCache {

	const PREFIX      = 'fhint_activity_';
	const TTL         = 12 * HOUR_IN_SECONDS;
	const REFRESH_GAP = HOUR_IN_SECONDS;

	/**
	 * The cached answer for a listing.
	 *
	 * @param string $location_name Google location resource name.
	 * @return array|null `{ fetched_at, latest, days }`, or null when none.
	 */
	public static function get( $location_name ) {
		$cached = get_transient( self::key( $location_name ) );

		return is_array( $cached ) && isset( $cached['days'] ) ? $cached : null;
	}

	/**
	 * Read the last 18 months from Google and keep the answer.
	 *
	 * Ends yesterday (UTC): today is never reported yet.
	 *
	 * @param string $location_name Google location resource name.
	 * @param int    $now           Current Unix time.
	 * @return array|WP_Error The cached answer.
	 */
	public static function read( $location_name, $now ) {
		$to   = gmdate( 'Y-m-d', $now - DAY_IN_SECONDS );
		$from = gmdate( 'Y-m-d', $now - Activity::HORIZON * DAY_IN_SECONDS );
		$raw  = Performance::fetch( (string) $location_name, $from, $to );

		if ( is_wp_error( $raw ) ) {
			return $raw;
		}

		$parsed = Activity::from_google( $raw );
		$cached = array(
			'fetched_at' => gmdate( 'Y-m-d H:i:s', $now ),
			'latest'     => $parsed['latest'],
			'days'       => $parsed['days'],
		);

		set_transient( self::key( $location_name ), $cached, self::TTL );

		return $cached;
	}

	/**
	 * Read again, unless the last read was less than REFRESH_GAP ago.
	 *
	 * @param string $location_name Google location resource name.
	 * @param int    $now           Current Unix time.
	 * @return array|WP_Error `{ refreshed: bool, cached: array }`.
	 */
	public static function refresh( $location_name, $now ) {
		$cached = self::get( $location_name );

		if ( $cached && $now - (int) strtotime( $cached['fetched_at'] . ' UTC' ) < self::REFRESH_GAP ) {
			return array(
				'refreshed' => false,
				'cached'    => $cached,
			);
		}

		$read = self::read( $location_name, $now );

		if ( is_wp_error( $read ) ) {
			return $read;
		}

		return array(
			'refreshed' => true,
			'cached'    => $read,
		);
	}

	/**
	 * Forget a listing's answer.
	 *
	 * @param string $location_name Google location resource name.
	 * @return void
	 */
	public static function forget( $location_name ) {
		delete_transient( self::key( $location_name ) );
	}

	/**
	 * The transient's name: a fixed prefix and a hash, so a resource name
	 * of any length fits WordPress's 172-character limit.
	 *
	 * @param string $location_name Google location resource name.
	 * @return string
	 */
	private static function key( $location_name ) {
		return self::PREFIX . md5( (string) $location_name );
	}
}
