<?php
/**
 * The Customer activity and Activity trend cards' figures.
 *
 * @package FoundHint
 */

namespace FHINT\App\Performance;

use FHINT\App\Google\Connection;
use FHINT\App\Google\GoogleLocationRepository;
use FHINT\App\Location\LocationRepository;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * One location's activity for one range: totals, the change against the
 * period before, and the trend's points.
 *
 * Says plainly when there is nothing to show and why — no listing linked,
 * Google not connected, Google not answering, or no activity yet — so the
 * cards explain it in words rather than showing zeros.
 */
class ActivityReport {

	/**
	 * The report for a location and range.
	 *
	 * Reads Google only when nothing is cached for the listing.
	 *
	 * @param int    $location_id Row id in wp_fhint_locations, 0 for the primary one.
	 * @param string $range       An Activity::RANGES key or 'custom'.
	 * @param string $from        Custom first day, 'Y-m-d'.
	 * @param string $to          Custom last day, 'Y-m-d'.
	 * @param int    $now         Current Unix time.
	 * @return array|WP_Error
	 */
	public static function for_location( $location_id, $range, $from, $to, $now ) {
		$name = self::listing( $location_id );

		if ( '' === $name ) {
			return array( 'state' => 'no_listing' );
		}

		$cached = ActivityCache::get( $name );

		if ( ! $cached ) {
			if ( Connection::STATUS_CONNECTED !== Connection::status() ) {
				return array( 'state' => 'not_connected' );
			}

			$cached = ActivityCache::read( $name, $now );

			if ( is_wp_error( $cached ) ) {
				return array(
					'state'   => 'error',
					'message' => $cached->get_error_message(),
				);
			}
		}

		$base = array(
			'fetched_at' => $cached['fetched_at'],
			'latest'     => $cached['latest'],
			'ranges'     => array_keys( Activity::RANGES ),
		);

		if ( null === $cached['latest'] ) {
			return array_merge( $base, array( 'state' => 'empty' ) );
		}

		$window = Activity::window( $range, $cached['latest'], $from, $to );

		if ( ! $window ) {
			return new WP_Error(
				'fhint_activity_range',
				__( 'Choose a date range within the last 18 months.', 'foundhint-local-seo' ),
				array( 'status' => 400 )
			);
		}

		$previous = Activity::previous( $window, $cached['latest'] );
		$totals   = Activity::totals( $cached['days'], $window );
		$before   = $previous ? Activity::totals( $cached['days'], $previous ) : null;
		$change   = array();

		foreach ( Activity::SERIES as $series ) {
			$change[ $series ] = $before ? Activity::change( $totals[ $series ], $before[ $series ] ) : null;
		}

		return array_merge(
			$base,
			array(
				'state'    => 'ready',
				'earliest' => gmdate( 'Y-m-d', (int) strtotime( $cached['latest'] . ' UTC' ) - ( Activity::HORIZON - 1 ) * DAY_IN_SECONDS ),
				'window'   => $window,
				'previous' => $previous,
				'totals'   => $totals,
				'before'   => $before,
				'change'   => $change,
				'step'     => $window['days'] > Activity::DAILY_UP_TO ? 'week' : 'day',
				'points'   => Activity::points( $cached['days'], $window ),
			)
		);
	}

	/**
	 * The Google listing linked to a location, or ''.
	 *
	 * @param int $location_id Row id, 0 for the primary location.
	 * @return string Google location resource name.
	 */
	public static function listing( $location_id ) {
		$location = $location_id ? LocationRepository::find( (int) $location_id ) : LocationRepository::primary();
		$listing  = $location ? GoogleLocationRepository::find_by_fhint_location( (int) $location['id'] ) : null;

		return $listing ? (string) $listing['location_name'] : '';
	}
}
