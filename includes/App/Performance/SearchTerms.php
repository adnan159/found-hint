<?php
/**
 * The Top search terms card's figures, worked out from Google's answer.
 *
 * @package FoundHint
 */

namespace FHINT\App\Performance;

defined( 'ABSPATH' ) || exit;

/**
 * Pure arithmetic — no database, no Google — so every rule is proved by the
 * smoke suite.
 *
 * Google gives search terms for whole months, and publishes a month early
 * the next one, so every period ends with last month: "Last month" is one
 * month, "60 days" two, "90 days" three. Each is compared with the same
 * number of months just before it.
 */
class SearchTerms {

	/**
	 * Period key => months.
	 */
	const PERIODS = array(
		'1' => 1,
		'2' => 2,
		'3' => 3,
	);

	/**
	 * Rows shown.
	 */
	const LIMIT = 10;

	/**
	 * Up to this day of the month, an empty last month is most likely not
	 * published yet rather than quiet.
	 */
	const RELEASE_DAY = 10;

	/**
	 * The months a period covers, ending with last month.
	 *
	 * @param int $months 1, 2 or 3.
	 * @param int $now    Current Unix time.
	 * @return array{from:string, to:string} 'Y-m' months.
	 */
	public static function range( $months, $now ) {
		$to = self::shift( gmdate( 'Y-m', $now ), -1 );

		return array(
			'from' => self::shift( $to, 1 - (int) $months ),
			'to'   => $to,
		);
	}

	/**
	 * The same number of months just before a range.
	 *
	 * @param array $range From range().
	 * @param int   $months 1, 2 or 3.
	 * @return array{from:string, to:string}
	 */
	public static function previous( array $range, $months ) {
		$to = self::shift( $range['from'], -1 );

		return array(
			'from' => self::shift( $to, 1 - (int) $months ),
			'to'   => $to,
		);
	}

	/**
	 * The rows: biggest counts first, then the terms Google only gives as
	 * "fewer than N", alphabetically; at most LIMIT.
	 *
	 * `change` is a whole percentage against the period before, and only
	 * when both periods have a real count. `new` is a term the period before
	 * did not have at all — said only when the period before had terms.
	 *
	 * @param array $current  Term => `{ value, threshold }`.
	 * @param array $previous The same for the period before.
	 * @return array[] Each `{ term, value, threshold, change, new }`.
	 */
	public static function rows( array $current, array $previous ) {
		$rows = array();

		foreach ( $current as $term => $count ) {
			$before = isset( $previous[ $term ] ) ? $previous[ $term ] : null;
			$change = null;

			if ( null !== $count['value'] && $before && null !== $before['value'] && $before['value'] > 0 ) {
				$change = (int) round( ( $count['value'] - $before['value'] ) / $before['value'] * 100 );
			}

			$rows[] = array(
				'term'      => (string) $term,
				'value'     => $count['value'],
				'threshold' => $count['threshold'],
				'change'    => $change,
				'new'       => ! $before && ! empty( $previous ),
			);
		}

		usort(
			$rows,
			static function ( $a, $b ) {
				if ( ( null === $a['value'] ) !== ( null === $b['value'] ) ) {
					return null === $a['value'] ? 1 : -1;
				}

				if ( $a['value'] !== $b['value'] ) {
					return $b['value'] - $a['value'];
				}

				return strcmp( $a['term'], $b['term'] );
			}
		);

		return array_slice( $rows, 0, self::LIMIT );
	}

	/**
	 * Why a period has no terms: 'not_ready' early in the month, when last
	 * month is most likely not published yet; 'empty' otherwise.
	 *
	 * @param int $now Current Unix time.
	 * @return string
	 */
	public static function empty_state( $now ) {
		return (int) gmdate( 'j', $now ) <= self::RELEASE_DAY ? 'not_ready' : 'empty';
	}

	/**
	 * A 'Y-m' month moved by some months.
	 *
	 * @param string $month 'Y-m'.
	 * @param int    $by    Months, negative to go back.
	 * @return string
	 */
	public static function shift( $month, $by ) {
		list( $year, $number ) = array_map( 'intval', explode( '-', $month ) );

		$index = $year * 12 + ( $number - 1 ) + (int) $by;

		return sprintf( '%04d-%02d', intdiv( $index, 12 ), $index % 12 + 1 );
	}
}
