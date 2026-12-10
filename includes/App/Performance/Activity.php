<?php
/**
 * The dashboard's activity figures, worked out from Google's daily data.
 *
 * @package FoundHint
 */

namespace FHINT\App\Performance;

defined( 'ABSPATH' ) || exit;

/**
 * Pure arithmetic over a listing's days — no database, no Google — so every
 * rule is proved by the smoke suite.
 *
 * Input is the cached days (`ActivityCache`): 'Y-m-d' => `{ views, calls,
 * directions, clicks }`, every day up to the newest reported one, quiet days
 * as 0. Google keeps about 18 months, so every window lives inside the last
 * HORIZON days before that newest day.
 */
class Activity {

	/**
	 * Days Google keeps, roughly; the oldest day a window may start on.
	 */
	const HORIZON = 548;

	/**
	 * Range key => length in days.
	 */
	const RANGES = array(
		'7D'  => 7,
		'30D' => 30,
		'3M'  => 90,
		'6M'  => 180,
		'1Y'  => 365,
		'18M' => 548,
	);

	/**
	 * Up to this many days the trend has one point per day; beyond, one per
	 * week.
	 */
	const DAILY_UP_TO = 92;

	const SERIES = array( 'views', 'calls', 'directions', 'clicks' );

	/**
	 * The days a range covers, ending on the newest reported day.
	 *
	 * A custom window is clamped to what Google has: it ends no later than
	 * the newest reported day and starts no earlier than HORIZON days before.
	 *
	 * @param string $range  A RANGES key or 'custom'.
	 * @param string $latest Newest reported day, 'Y-m-d'.
	 * @param string $from   Custom first day, 'Y-m-d'.
	 * @param string $to     Custom last day, 'Y-m-d'.
	 * @return array{from:string, to:string, days:int}|null Null when unusable.
	 */
	public static function window( $range, $latest, $from = '', $to = '' ) {
		$end_ts = self::ts( $latest );

		if ( null === $end_ts ) {
			return null;
		}

		$oldest = $end_ts - ( self::HORIZON - 1 ) * DAY_IN_SECONDS;

		if ( 'custom' === $range ) {
			$start = self::ts( $from );
			$stop  = self::ts( $to );

			if ( null === $start || null === $stop ) {
				return null;
			}

			$stop  = min( $stop, $end_ts );
			$start = max( $start, $oldest );

			if ( $start > $stop ) {
				return null;
			}

			return self::span( $start, $stop );
		}

		if ( ! isset( self::RANGES[ $range ] ) ) {
			return null;
		}

		return self::span( $end_ts - ( self::RANGES[ $range ] - 1 ) * DAY_IN_SECONDS, $end_ts );
	}

	/**
	 * The window of the same length just before another one, or null when it
	 * would reach past what Google keeps — so no change is claimed against
	 * days that were never read.
	 *
	 * @param array  $window From window().
	 * @param string $latest Newest reported day, 'Y-m-d'.
	 * @return array{from:string, to:string, days:int}|null
	 */
	public static function previous( array $window, $latest ) {
		$stop   = self::ts( $window['from'] ) - DAY_IN_SECONDS;
		$start  = $stop - ( $window['days'] - 1 ) * DAY_IN_SECONDS;
		$oldest = self::ts( $latest ) - ( self::HORIZON - 1 ) * DAY_IN_SECONDS;

		return $start < $oldest ? null : self::span( $start, $stop );
	}

	/**
	 * Sum each figure over a window.
	 *
	 * @param array $days   Cached days.
	 * @param array $window From window().
	 * @return array{views:int, calls:int, directions:int, clicks:int}
	 */
	public static function totals( array $days, array $window ) {
		$totals = array_fill_keys( self::SERIES, 0 );

		foreach ( self::dates( $window ) as $date ) {
			foreach ( self::SERIES as $series ) {
				$totals[ $series ] += isset( $days[ $date ][ $series ] ) ? (int) $days[ $date ][ $series ] : 0;
			}
		}

		return $totals;
	}

	/**
	 * Percentage change from one total to another, one decimal.
	 *
	 * @param int $now    This period.
	 * @param int $before The period before.
	 * @return float|null Null when there is nothing to compare with (0 before).
	 */
	public static function change( $now, $before ) {
		if ( (int) $before <= 0 ) {
			return null;
		}

		return round( ( (int) $now - (int) $before ) / (int) $before * 100, 1 );
	}

	/**
	 * The trend's points: one per day up to DAILY_UP_TO days, else one per
	 * 7 days from the window's first day (the last point may be shorter).
	 *
	 * @param array $days   Cached days.
	 * @param array $window From window().
	 * @return array[] Each `{ from, to, views, calls, directions, clicks }`.
	 */
	public static function points( array $days, array $window ) {
		$step   = $window['days'] > self::DAILY_UP_TO ? 7 : 1;
		$points = array();

		foreach ( array_chunk( self::dates( $window ), $step ) as $chunk ) {
			$point = array(
				'from' => $chunk[0],
				'to'   => $chunk[ count( $chunk ) - 1 ],
			);

			foreach ( self::SERIES as $series ) {
				$point[ $series ] = 0;

				foreach ( $chunk as $date ) {
					$point[ $series ] += isset( $days[ $date ][ $series ] ) ? (int) $days[ $date ][ $series ] : 0;
				}
			}

			$points[] = $point;
		}

		return $points;
	}

	/**
	 * Google's day => metric => value|null as the four figures, keeping only
	 * days up to the newest one with any value. Earlier empty days are 0;
	 * later ones are "not reported yet" and left out.
	 *
	 * @param array $raw From Performance::parse().
	 * @return array{latest:?string, days:array}
	 */
	public static function from_google( array $raw ) {
		$latest = null;

		foreach ( $raw as $date => $metrics ) {
			foreach ( (array) $metrics as $value ) {
				if ( null !== $value ) {
					$latest = (string) $date;
					break;
				}
			}
		}

		$days = array();

		foreach ( $raw as $date => $metrics ) {
			if ( null === $latest || strcmp( (string) $date, $latest ) > 0 ) {
				continue;
			}

			$day = array_fill_keys( self::SERIES, 0 );

			foreach ( (array) $metrics as $metric => $value ) {
				$series = Metrics::series_of( (string) $metric );

				if ( $series ) {
					$day[ $series ] += (int) $value;
				}
			}

			$days[ (string) $date ] = $day;
		}

		return array(
			'latest' => $latest,
			'days'   => $days,
		);
	}

	/**
	 * Every date in a window, oldest first.
	 *
	 * @param array $window From window().
	 * @return string[]
	 */
	private static function dates( array $window ) {
		$dates = array();
		$start = self::ts( $window['from'] );

		for ( $i = 0; $i < $window['days']; $i++ ) {
			$dates[] = gmdate( 'Y-m-d', $start + $i * DAY_IN_SECONDS );
		}

		return $dates;
	}

	/**
	 * A window from two UTC midnights.
	 *
	 * @param int $start First day.
	 * @param int $stop  Last day.
	 * @return array{from:string, to:string, days:int}
	 */
	private static function span( $start, $stop ) {
		return array(
			'from' => gmdate( 'Y-m-d', $start ),
			'to'   => gmdate( 'Y-m-d', $stop ),
			'days' => (int) round( ( $stop - $start ) / DAY_IN_SECONDS ) + 1,
		);
	}

	/**
	 * UTC midnight of a 'Y-m-d' date.
	 *
	 * @param string $date Candidate.
	 * @return int|null
	 */
	private static function ts( $date ) {
		if ( ! preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/', (string) $date, $m ) || ! checkdate( (int) $m[2], (int) $m[3], (int) $m[1] ) ) {
			return null;
		}

		return gmmktime( 0, 0, 0, (int) $m[2], (int) $m[3], (int) $m[1] );
	}
}
