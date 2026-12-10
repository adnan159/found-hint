<?php
/**
 * Profile completeness, for the dashboard.
 *
 * @package FoundHint
 */

namespace FHINT\App\Dashboard;

use FHINT\App\Location\LocationAttributeRepository;
use FHINT\App\Post\PostRepository;
use FHINT\App\Profile\Profile;
use FHINT\App\Profile\Sections;

defined( 'ABSPATH' ) || exit;

/**
 * How complete one location's profile is: a checklist of what customers and
 * Google look for, read from the same sections the Business screen shows,
 * so "missing" here always means "empty there".
 *
 * Reads stored rows only; nothing here contacts Google.
 *
 * Each item names the screen and tab that holds it, so the dashboard's
 * **Fix** goes straight to the field. An item that cannot apply is left out
 * rather than failed — a link Google does not offer in the business's
 * country, or a post when no Google listing is linked (posts live on
 * Google) — so the percentage never counts against what cannot be done.
 *
 * Labels are the admin app's: this returns ids, so the same answer serves
 * any language.
 */
class Completeness {

	/**
	 * A post this recent keeps a listing looking active.
	 */
	const RECENT_POST_DAYS = 7;

	/**
	 * The checklist for a location.
	 *
	 * @param int $location_id Row id in wp_fhint_locations, 0 for the primary one.
	 * @return array{total:int, passed:int, percent:int, items:array[]}
	 */
	public static function for_location( $location_id ) {
		Profile::select( (int) $location_id );

		$location = Profile::location();
		$info     = Sections\Info::read();
		$address  = Sections\Address::read();
		$hours    = Sections\Hours::read();
		$social   = Sections\Social::read();
		$services = Sections\Services::read();
		$media    = Sections\Media::read();
		$google   = Profile::google_location();

		$description = (string) ( isset( $info['description'] ) ? $info['description'] : '' );
		$links       = isset( $social['booking_links'] ) ? (array) $social['booking_links'] : array();
		$offered     = isset( $social['booking_offered'] ) ? (array) $social['booking_offered'] : array();

		$items = array(
			self::item( 'business_name', '' !== trim( (string) $info['name'] ), 'info' ),
			self::item( 'primary_category', '' !== trim( (string) $info['primary_category'] ), 'info' ),
			self::item( 'additional_categories', ! empty( $info['secondary_categories'] ), 'info' ),
			self::item( 'description', '' !== trim( $description ), 'info' ),
			self::item(
				'keyword_in_description',
				self::mentions( $description, array( $info['primary_category'], isset( $address['city'] ) ? $address['city'] : '' ) ),
				'info'
			),
			self::item( 'phone', '' !== trim( (string) $info['phone'] ), 'info' ),
			self::item( 'website', '' !== trim( (string) $info['website'] ), 'info' ),
			self::item( 'opening_hours', ! empty( $hours['opening_hours']['has_any_hours'] ), 'hours' ),
			self::item( 'opening_date', '' !== trim( (string) $info['opening_date'] ), 'info' ),
			self::item( 'logo', ! empty( $media['logo'] ), 'media' ),
			self::item( 'cover_photo', ! empty( $media['cover'] ), 'media' ),
			self::item( 'other_photos', ! empty( $media['gallery'] ), 'media' ),
			self::item(
				'attributes',
				$location && (bool) LocationAttributeRepository::for_location( (int) $location['id'] ),
				'attributes'
			),
			self::item( 'services', ! empty( $services['items'] ), 'services' ),
		);

		if ( ! empty( $offered['appointment'] ) ) {
			$items[] = self::item( 'appointment_link', ! empty( $links['appointment'] ), 'social' );
		}

		if ( ! empty( $offered['text_messaging'] ) || ! empty( $offered['whatsapp'] ) ) {
			$items[] = self::item( 'messaging', ! empty( $links['text_messaging'] ) || ! empty( $links['whatsapp'] ), 'social' );
		}

		$items[] = self::item( 'social_profiles', ! empty( $social['same_as'] ), 'social' );

		if ( $google ) {
			$items[] = array(
				'id'     => 'recent_posts',
				'passed' => PostRepository::count(
					array(
						'location_name' => (string) $google['location_name'],
						'status'        => 'live',
						'days'          => self::RECENT_POST_DAYS,
					)
				) > 0,
				'screen' => 'posts',
				'tab'    => '',
			);
		}

		$passed = count( array_filter( wp_list_pluck( $items, 'passed' ) ) );
		$total  = count( $items );

		return array(
			'total'   => $total,
			'passed'  => $passed,
			'percent' => $total ? (int) floor( $passed / $total * 100 ) : 0,
			'items'   => $items,
		);
	}

	/**
	 * Whether the description names any of the given words, ignoring case.
	 * An empty description names nothing.
	 *
	 * @param string   $text  The description.
	 * @param string[] $words The main category and the city.
	 * @return bool
	 */
	public static function mentions( $text, array $words ) {
		$text = function_exists( 'mb_strtolower' ) ? mb_strtolower( (string) $text ) : strtolower( (string) $text );

		if ( '' === trim( $text ) ) {
			return false;
		}

		foreach ( $words as $word ) {
			$word = trim( (string) $word );
			$word = function_exists( 'mb_strtolower' ) ? mb_strtolower( $word ) : strtolower( $word );

			if ( '' !== $word && false !== strpos( $text, $word ) ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * One checklist item on the Business screen.
	 *
	 * @param string $id     Item id; the admin app holds its label.
	 * @param bool   $passed Whether it is filled in.
	 * @param string $tab    The Business screen tab that holds it.
	 * @return array{id:string, passed:bool, screen:string, tab:string}
	 */
	private static function item( $id, $passed, $tab ) {
		return array(
			'id'     => $id,
			'passed' => (bool) $passed,
			'screen' => 'business',
			'tab'    => $tab,
		);
	}
}
