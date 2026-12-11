<?php
/**
 * The dashboard's reviews card.
 *
 * @package FoundHint
 */

namespace FHINT\App\Dashboard;

use FHINT\App\Google\GoogleLocationRepository;
use FHINT\App\Location\LocationRepository;
use FHINT\App\Review\ReplyContext;
use FHINT\App\Review\ReviewRepository;
use FHINT\App\Review\Reviews;

defined( 'ABSPATH' ) || exit;

/**
 * One location's reviews at a glance: the rating, how many are waiting on a
 * reply, reviews per month, and the latest few.
 *
 * Reviews come from the location's own Google listing and are read from the
 * stored copy; nothing here contacts Google. A location with no listing
 * linked has no reviews to show, and says so (`linked: false`) — the card
 * then explains that in words instead of showing zeros.
 */
class ReviewSummary {

	/**
	 * Months shown in "Reviews per month", the current one included.
	 */
	const MONTHS = 6;

	/**
	 * Reviews listed under the figures.
	 */
	const LATEST = 5;

	/**
	 * The card's figures for a location.
	 *
	 * @param int $location_id Row id in wp_fhint_locations, 0 for the primary one.
	 * @param int $now         Current Unix time.
	 * @return array
	 */
	public static function for_location( $location_id, $now ) {
		$location = $location_id ? LocationRepository::find( (int) $location_id ) : LocationRepository::primary();
		$listing  = $location ? GoogleLocationRepository::find_by_fhint_location( (int) $location['id'] ) : null;

		if ( ! $listing ) {
			return array( 'linked' => false );
		}

		$name    = (string) $listing['location_name'];
		$summary = ReviewRepository::summary( $name );
		$months  = self::month_keys( $now );
		$counts  = ReviewRepository::monthly_counts( $name, $months[0] . '-01 00:00:00' );
		$per     = array();

		foreach ( $months as $month ) {
			$per[] = array(
				'month' => $month,
				'count' => isset( $counts[ $month ] ) ? $counts[ $month ] : 0,
			);
		}

		$latest = Reviews::listing(
			array(
				'location_name' => $name,
				'per_page'      => self::LATEST,
			)
		);

		return array(
			'linked'        => true,
			'location_name' => $name,
			'average'       => (float) $summary['average'],
			'count'         => (int) $summary['count'],
			'unanswered'    => (int) $summary['unanswered'],
			'per_month'     => $per,
			'latest'        => $latest['items'],
			// What a reply's placeholders become, as on the Reviews screen.
			'reply'         => ReplyContext::for_listing( $name ),
		);
	}

	/**
	 * The last MONTHS calendar months, oldest first, ending with this one.
	 *
	 * @param int $now Current Unix time.
	 * @return string[] 'YYYY-MM' keys.
	 */
	public static function month_keys( $now ) {
		$year  = (int) gmdate( 'Y', $now );
		$month = (int) gmdate( 'n', $now );
		$keys  = array();

		for ( $i = self::MONTHS - 1; $i >= 0; $i-- ) {
			$m = $month - $i;
			$y = $year;

			while ( $m < 1 ) {
				$m += 12;
				--$y;
			}

			$keys[] = sprintf( '%04d-%02d', $y, $m );
		}

		return $keys;
	}
}
