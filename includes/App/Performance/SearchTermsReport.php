<?php
/**
 * The Top search terms card.
 *
 * @package FoundHint
 */

namespace FHINT\App\Performance;

use FHINT\App\Google\Connection;
use FHINT\App\Google\SearchKeywords;

defined( 'ABSPATH' ) || exit;

/**
 * One location's top search terms for a period, compared with the period
 * before. No table: each month range Google answers for is kept in a
 * transient for a day (terms change once a month), so switching tabs reads
 * Google at most twice per tab per day. Only ever from an admin REST request.
 *
 * Says plainly when there is nothing to show and why, as `ActivityReport`.
 */
class SearchTermsReport {

	const PREFIX = 'fhint_terms_';
	const TTL    = DAY_IN_SECONDS;

	/**
	 * The report for a location and period.
	 *
	 * @param int    $location_id Row id in wp_fhint_locations, 0 for the primary one.
	 * @param string $period      A SearchTerms::PERIODS key.
	 * @param int    $now         Current Unix time.
	 * @return array
	 */
	public static function for_location( $location_id, $period, $now ) {
		$name   = ActivityReport::listing( $location_id );
		$months = isset( SearchTerms::PERIODS[ $period ] ) ? SearchTerms::PERIODS[ $period ] : 1;
		$range  = SearchTerms::range( $months, $now );

		if ( '' === $name ) {
			return array( 'state' => 'no_listing' );
		}

		$current = self::cached( $name, $range );

		if ( null === $current && Connection::STATUS_CONNECTED !== Connection::status() ) {
			return array( 'state' => 'not_connected' );
		}

		$current = null === $current ? self::read( $name, $range ) : $current;

		if ( is_wp_error( $current ) ) {
			return array(
				'state'   => 'error',
				'message' => $current->get_error_message(),
			);
		}

		$base = array(
			'months' => $range,
		);

		if ( ! $current ) {
			return array_merge( $base, array( 'state' => SearchTerms::empty_state( $now ) ) );
		}

		$before   = SearchTerms::previous( $range, $months );
		$previous = self::cached( $name, $before );
		$previous = null === $previous ? self::read( $name, $before ) : $previous;

		return array_merge(
			$base,
			array(
				'state'    => 'ready',
				'previous' => $before,
				// A failed read of the period before costs only the changes.
				'rows'     => SearchTerms::rows( $current, is_wp_error( $previous ) ? array() : $previous ),
			)
		);
	}

	/**
	 * Read a month range from Google and keep it for a day.
	 *
	 * @param string $name  Google location resource name.
	 * @param array  $range `{ from, to }` months.
	 * @return array|\WP_Error Term => count.
	 */
	private static function read( $name, array $range ) {
		$terms = SearchKeywords::fetch( $name, $range['from'], $range['to'] );

		if ( ! is_wp_error( $terms ) ) {
			set_transient( self::key( $name, $range ), $terms, self::TTL );
		}

		return $terms;
	}

	/**
	 * A kept month range, or null.
	 *
	 * @param string $name  Google location resource name.
	 * @param array  $range `{ from, to }` months.
	 * @return array|null
	 */
	private static function cached( $name, array $range ) {
		$terms = get_transient( self::key( $name, $range ) );

		return is_array( $terms ) ? $terms : null;
	}

	/**
	 * The transient's name: a fixed prefix and a hash, within WordPress's
	 * 172-character limit.
	 *
	 * @param string $name  Google location resource name.
	 * @param array  $range `{ from, to }` months.
	 * @return string
	 */
	public static function key( $name, array $range ) {
		return self::PREFIX . md5( $name . '|' . $range['from'] . '|' . $range['to'] );
	}
}
