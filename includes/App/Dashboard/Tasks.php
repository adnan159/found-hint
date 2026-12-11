<?php
/**
 * The dashboard's To-do card.
 *
 * @package FoundHint
 */

namespace FHINT\App\Dashboard;

use FHINT\App\Post\PostRepository;
use FHINT\App\Profile\Profile;
use FHINT\App\Profile\Sections;
use FHINT\App\Review\Reviews;

defined( 'ABSPATH' ) || exit;

/**
 * The tasks FoundHint writes for one location from its profile, reviews and
 * posts. Reads stored rows only; nothing here contacts Google.
 *
 * Each task has a stable id (location and rule), so a snooze or a dismissal
 * (`TaskState`, per user) sticks to it. Labels are the admin app's: this
 * returns types and figures.
 *
 * `build()` holds every rule and takes plain values, so the smoke suite
 * proves them without a database; `for_location()` gathers those values.
 */
class Tasks {

	/**
	 * A description shorter than this needs work.
	 */
	const DESCRIPTION_MIN = 250;

	/**
	 * Days without a post before "No post in N days".
	 */
	const POST_GAP_DAYS = 7;

	/**
	 * Checklist items left to their own task, not listed as profile gaps.
	 */
	const NOT_GAPS = array( 'description', 'keyword_in_description', 'recent_posts' );

	/**
	 * The tasks for a location, snoozed and dismissed ones left out.
	 *
	 * @param int $location_id Row id in wp_fhint_locations, 0 for the primary one.
	 * @param int $user_id     Whose snoozes and dismissals apply.
	 * @param int $now         Current Unix time.
	 * @return array[]
	 */
	public static function for_location( $location_id, $user_id, $now ) {
		$completeness = Completeness::for_location( $location_id );

		// Completeness selected the location; these sections read the same one.
		$location = Profile::location();
		$info     = Sections\Info::read();
		$address  = Sections\Address::read();
		$listing  = Profile::google_location();
		$name     = $listing ? (string) $listing['location_name'] : '';

		$tasks = self::build(
			array(
				'location_id'  => $location ? (int) $location['id'] : 0,
				'gaps'         => $completeness['items'],
				'description'  => isset( $info['description'] ) ? (string) $info['description'] : '',
				'city'         => isset( $address['city'] ) ? (string) $address['city'] : '',
				'linked'       => '' !== $name,
				'unanswered'   => $name ? self::unanswered( $name ) : array(),
				'last_post_at' => $name ? self::last_post_at( $name ) : null,
			),
			$now
		);

		return TaskState::visible( $tasks, (int) $user_id, $now );
	}

	/**
	 * Every rule, from plain values.
	 *
	 * @param array $facts `{ location_id, gaps, description, city, linked,
	 *                     unanswered (reviews, newest first), last_post_at }`.
	 * @param int   $now   Current Unix time.
	 * @return array[] Each `{ id, type, tone, … }`.
	 */
	public static function build( array $facts, $now ) {
		$prefix = (int) $facts['location_id'] . ':';
		$tasks  = array();

		foreach ( $facts['gaps'] as $item ) {
			if ( empty( $item['passed'] ) && ! in_array( $item['id'], self::NOT_GAPS, true ) ) {
				$tasks[] = array(
					'id'     => $prefix . 'gap:' . $item['id'],
					'type'   => 'gap',
					'tone'   => 'high',
					'item'   => $item['id'],
					'screen' => $item['screen'],
					'tab'    => $item['tab'],
				);
			}
		}

		// The oldest unhappy review still waiting: the one most at risk.
		$low = null;

		foreach ( $facts['unanswered'] as $review ) {
			if ( (int) $review['star_rating'] >= 1 && (int) $review['star_rating'] <= 3 ) {
				$low = $review;
			}
		}

		if ( $low ) {
			$tasks[] = array(
				'id'     => $prefix . 'low-review:' . $low['review_id'],
				'type'   => 'low_review',
				'tone'   => 'high',
				'review' => $low,
			);
		}

		if ( $facts['unanswered'] ) {
			$tasks[] = array(
				'id'    => $prefix . 'unanswered',
				'type'  => 'unanswered',
				'tone'  => 'medium',
				'count' => count( $facts['unanswered'] ),
			);
		}

		$description = trim( (string) $facts['description'] );

		if ( '' === $description ) {
			$tasks[] = array(
				'id'     => $prefix . 'description',
				'type'   => 'description_missing',
				'tone'   => 'high',
				'screen' => 'business',
				'tab'    => 'info',
			);
		} else {
			$length   = function_exists( 'mb_strlen' ) ? mb_strlen( $description ) : strlen( $description );
			$has_city = Completeness::mentions( $description, array( $facts['city'] ) );

			if ( $length < self::DESCRIPTION_MIN || ( '' !== trim( (string) $facts['city'] ) && ! $has_city ) ) {
				$tasks[] = array(
					'id'       => $prefix . 'description',
					'type'     => 'description',
					'tone'     => 'medium',
					'length'   => $length,
					'short'    => $length < self::DESCRIPTION_MIN,
					'has_city' => $has_city,
					'screen'   => 'business',
					'tab'      => 'info',
				);
			}
		}

		if ( $facts['linked'] ) {
			$last = $facts['last_post_at'] ? strtotime( $facts['last_post_at'] . ' UTC' ) : false;
			$days = $last ? (int) floor( ( $now - $last ) / DAY_IN_SECONDS ) : null;

			if ( null === $days || $days > self::POST_GAP_DAYS ) {
				$tasks[] = array(
					'id'        => $prefix . 'no-post',
					'type'      => 'no_post',
					'tone'      => 'medium',
					'days'      => $days,
					'last_post' => $facts['last_post_at'],
				);
			}
		}

		// Urgent first, each group in rule order (grouped rather than sorted:
		// usort is not stable before PHP 8).
		$high = array();
		$rest = array();

		foreach ( $tasks as $task ) {
			if ( 'high' === $task['tone'] ) {
				$high[] = $task;
			} else {
				$rest[] = $task;
			}
		}

		return array_merge( $high, $rest );
	}

	/**
	 * The listing's reviews still waiting for a reply, newest first.
	 *
	 * @param string $name Google location resource name.
	 * @return array[]
	 */
	private static function unanswered( $name ) {
		$listing = Reviews::listing(
			array(
				'location_name' => $name,
				'unanswered'    => true,
			)
		);

		// The repository leaves removed reviews out unless asked for them.
		return $listing['items'];
	}

	/**
	 * When the newest live post went up.
	 *
	 * @param string $name Google location resource name.
	 * @return string|null MySQL UTC datetime.
	 */
	private static function last_post_at( $name ) {
		$posts = PostRepository::all(
			array(
				'location_name' => $name,
				'status'        => 'live',
				'per_page'      => 1,
			)
		);

		if ( ! $posts ) {
			return null;
		}

		return ! empty( $posts[0]['published_at'] ) ? (string) $posts[0]['published_at'] : (string) $posts[0]['updated_at'];
	}
}
