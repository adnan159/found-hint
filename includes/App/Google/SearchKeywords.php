<?php
/**
 * Business Profile Performance API: monthly search keywords.
 *
 * @package FoundHint
 */

namespace FHINT\App\Google;

use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * Reads the words people searched on Google before a listing was shown to
 * them, for a range of whole months.
 *
 * Google gives a count only when it is large enough; a small one comes back
 * as a threshold ("fewer than 15"), never as a number. Google publishes a
 * month's terms early the next month, so the current month is always empty.
 *
 * Called from an admin REST request through `SearchTermsReport` — never
 * while a page renders. At most MAX_PAGES requests per read, to spare the
 * quota every site on FoundHint Connect shares.
 */
class SearchKeywords {

	const URL       = 'https://businessprofileperformance.googleapis.com/v1/%s/searchkeywords/impressions/monthly';
	const PAGE_SIZE = 100;
	const MAX_PAGES = 3;

	/**
	 * The terms for a range of months, summed over the range by Google.
	 *
	 * @param string $location_name Google location resource name.
	 * @param string $from          First month, 'Y-m'.
	 * @param string $to            Last month, 'Y-m'.
	 * @return array<string, array{value:?int, threshold:?int}>|WP_Error Term => count.
	 */
	public static function fetch( $location_name, $from, $to ) {
		$location_name = (string) $location_name;

		if ( ! preg_match( '#^locations/[A-Za-z0-9_-]+$#', $location_name ) || ! self::is_month( $from ) || ! self::is_month( $to ) ) {
			return new WP_Error( 'fhint_search_terms_bad_request', __( 'That listing or month range is not valid.', 'foundhint-local-seo' ), array( 'status' => 400 ) );
		}

		$terms = array();
		$token = '';

		for ( $page = 0; $page < self::MAX_PAGES; $page++ ) {
			$query = self::query( $from, $to ) . ( '' !== $token ? '&pageToken=' . rawurlencode( $token ) : '' );

			$response = Client::get( sprintf( self::URL, $location_name ) . '?' . $query );

			if ( is_wp_error( $response ) ) {
				return $response;
			}

			$terms = array_merge( $terms, self::parse( $response ) );
			$token = isset( $response['nextPageToken'] ) ? (string) $response['nextPageToken'] : '';

			if ( '' === $token ) {
				break;
			}
		}

		return $terms;
	}

	/**
	 * The query string for a month range.
	 *
	 * @param string $from First month, 'Y-m'.
	 * @param string $to   Last month, 'Y-m'.
	 * @return string
	 */
	public static function query( $from, $to ) {
		list( $from_year, $from_month ) = array_map( 'intval', explode( '-', $from ) );
		list( $to_year, $to_month )     = array_map( 'intval', explode( '-', $to ) );

		return 'monthlyRange.startMonth.year=' . $from_year
			. '&monthlyRange.startMonth.month=' . $from_month
			. '&monthlyRange.endMonth.year=' . $to_year
			. '&monthlyRange.endMonth.month=' . $to_month
			. '&pageSize=' . self::PAGE_SIZE;
	}

	/**
	 * One page of Google's answer as term => `{ value, threshold }`. A term
	 * with neither is dropped.
	 *
	 * @param array $response Decoded response.
	 * @return array<string, array{value:?int, threshold:?int}>
	 */
	public static function parse( array $response ) {
		$terms = array();
		$items = isset( $response['searchKeywordsCounts'] ) ? (array) $response['searchKeywordsCounts'] : array();

		foreach ( $items as $item ) {
			$term = isset( $item['searchKeyword'] ) ? trim( (string) $item['searchKeyword'] ) : '';
			$data = isset( $item['insightsValue'] ) ? (array) $item['insightsValue'] : array();

			if ( '' === $term ) {
				continue;
			}

			if ( isset( $data['value'] ) && '' !== (string) $data['value'] ) {
				$terms[ $term ] = array(
					'value'     => max( 0, (int) $data['value'] ),
					'threshold' => null,
				);
			} elseif ( isset( $data['threshold'] ) && '' !== (string) $data['threshold'] ) {
				$terms[ $term ] = array(
					'value'     => null,
					'threshold' => max( 0, (int) $data['threshold'] ),
				);
			}
		}

		return $terms;
	}

	/**
	 * Whether a string is a 'Y-m' month.
	 *
	 * @param string $value Candidate.
	 * @return bool
	 */
	private static function is_month( $value ) {
		return (bool) preg_match( '/^\d{4}-(0[1-9]|1[0-2])$/', (string) $value );
	}
}
