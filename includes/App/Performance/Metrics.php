<?php
/**
 * Which Google metric feeds which dashboard figure.
 *
 * @package FoundHint
 */

namespace FHINT\App\Performance;

defined( 'ABSPATH' ) || exit;

/**
 * Maps Google's daily metrics to the four figures the dashboard shows:
 * the four impression metrics are summed into "profile views".
 */
class Metrics {

	const SERIES = array(
		'BUSINESS_IMPRESSIONS_DESKTOP_MAPS'   => 'views',
		'BUSINESS_IMPRESSIONS_DESKTOP_SEARCH' => 'views',
		'BUSINESS_IMPRESSIONS_MOBILE_MAPS'    => 'views',
		'BUSINESS_IMPRESSIONS_MOBILE_SEARCH'  => 'views',
		'CALL_CLICKS'                         => 'calls',
		'BUSINESS_DIRECTION_REQUESTS'         => 'directions',
		'WEBSITE_CLICKS'                      => 'clicks',
	);

	/**
	 * The dashboard figure a Google metric counts towards.
	 *
	 * @param string $metric Google DailyMetric.
	 * @return string 'views', 'calls', 'directions', 'clicks', or '' if unknown.
	 */
	public static function series_of( $metric ) {
		return isset( self::SERIES[ $metric ] ) ? self::SERIES[ $metric ] : '';
	}
}
