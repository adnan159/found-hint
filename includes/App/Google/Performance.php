<?php
/**
 * Business Profile Performance API.
 *
 * @package FoundHint
 */

namespace FHINT\App\Google;

use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * Reads a listing's daily performance from Google: how often it was seen,
 * and how often people called, asked for directions or opened the website.
 *
 * One read only — `fetchMultiDailyMetricsTimeSeries` — through the same
 * OAuth connection and scope (`business.manage`) as the rest of the plugin.
 * Called by `PerformanceSync`, from WP-Cron or a button an admin pressed;
 * never while a page renders.
 */
class Performance {

	const URL = 'https://businessprofileperformance.googleapis.com/v1/%s:fetchMultiDailyMetricsTimeSeries';

	/**
	 * Google's daily metrics this plugin stores. The four impressions are
	 * summed into "profile views".
	 */
	const METRICS = array(
		'BUSINESS_IMPRESSIONS_DESKTOP_MAPS',
		'BUSINESS_IMPRESSIONS_DESKTOP_SEARCH',
		'BUSINESS_IMPRESSIONS_MOBILE_MAPS',
		'BUSINESS_IMPRESSIONS_MOBILE_SEARCH',
		'CALL_CLICKS',
		'BUSINESS_DIRECTION_REQUESTS',
		'WEBSITE_CLICKS',
	);

	/**
	 * Every metric for every day in a range, as Google returns it.
	 *
	 * Google leaves `value` out of a day with nothing in it; that comes back
	 * here as null, and the caller decides what it means.
	 *
	 * @param string $location_name Google location resource name.
	 * @param string $from          First day, 'Y-m-d'.
	 * @param string $to            Last day, 'Y-m-d'.
	 * @return array<string, array<string, int|null>>|WP_Error Day => metric => value.
	 */
	public static function fetch( $location_name, $from, $to ) {
		$location_name = (string) $location_name;

		if ( ! preg_match( '#^locations/[A-Za-z0-9_-]+$#', $location_name ) || ! self::is_date( $from ) || ! self::is_date( $to ) ) {
			return new WP_Error( 'fhint_performance_bad_request', __( 'That listing or date range is not valid.', 'foundhint-local-seo' ), array( 'status' => 400 ) );
		}

		$response = Client::get( sprintf( self::URL, $location_name ) . '?' . self::query( $from, $to ) );

		if ( is_wp_error( $response ) ) {
			return $response;
		}

		return self::parse( $response );
	}

	/**
	 * The query string. Google takes each metric as its own repeated
	 * `dailyMetrics` parameter, which `http_build_query()` cannot write.
	 *
	 * @param string $from First day, 'Y-m-d'.
	 * @param string $to   Last day, 'Y-m-d'.
	 * @return string
	 */
	public static function query( $from, $to ) {
		$parts = array();

		foreach ( self::METRICS as $metric ) {
			$parts[] = 'dailyMetrics=' . $metric;
		}

		foreach ( array( 'startDate' => $from, 'endDate' => $to ) as $field => $date ) {
			list( $year, $month, $day ) = array_map( 'intval', explode( '-', $date ) );

			$parts[] = "dailyRange.{$field}.year={$year}";
			$parts[] = "dailyRange.{$field}.month={$month}";
			$parts[] = "dailyRange.{$field}.day={$day}";
		}

		return implode( '&', $parts );
	}

	/**
	 * Google's answer as day => metric => value (null when Google sent none).
	 *
	 * @param array $response Decoded response.
	 * @return array<string, array<string, int|null>>
	 */
	public static function parse( array $response ) {
		$days = array();

		$groups = isset( $response['multiDailyMetricTimeSeries'] ) ? (array) $response['multiDailyMetricTimeSeries'] : array();

		foreach ( $groups as $group ) {
			$series = isset( $group['dailyMetricTimeSeries'] ) ? (array) $group['dailyMetricTimeSeries'] : array();

			foreach ( $series as $one ) {
				$metric = isset( $one['dailyMetric'] ) ? (string) $one['dailyMetric'] : '';

				if ( ! in_array( $metric, self::METRICS, true ) ) {
					continue;
				}

				$values = isset( $one['timeSeries']['datedValues'] ) ? (array) $one['timeSeries']['datedValues'] : array();

				foreach ( $values as $entry ) {
					$date = isset( $entry['date'] ) ? $entry['date'] : array();

					if ( empty( $date['year'] ) || empty( $date['month'] ) || empty( $date['day'] ) ) {
						continue;
					}

					$day = sprintf( '%04d-%02d-%02d', (int) $date['year'], (int) $date['month'], (int) $date['day'] );

					$days[ $day ][ $metric ] = isset( $entry['value'] ) && '' !== (string) $entry['value'] ? max( 0, (int) $entry['value'] ) : null;
				}
			}
		}

		ksort( $days );

		return $days;
	}

	/**
	 * Whether a string is a real 'Y-m-d' date.
	 *
	 * @param string $value Candidate.
	 * @return bool
	 */
	private static function is_date( $value ) {
		if ( ! preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/', (string) $value, $m ) ) {
			return false;
		}

		return checkdate( (int) $m[2], (int) $m[3], (int) $m[1] );
	}
}
