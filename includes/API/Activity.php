<?php
/**
 * Activity REST controller.
 *
 * @package FoundHint
 */

namespace FHINT\API;

use FHINT\App\Location\LocationRepository;
use FHINT\App\Performance\Activity as ActivityMath;
use FHINT\App\Performance\ActivityCache;
use FHINT\App\Performance\ActivityReport;
use WP_REST_Server;

defined( 'ABSPATH' ) || exit;

/**
 * The dashboard's Customer activity and Activity trend figures, from Google's
 * Business Profile Performance API through `ActivityCache`.
 *
 * `GET` reads the cache and fills it on a miss; `POST …/refresh` reads
 * Google again (at most hourly). Both are admin-only REST requests — the
 * front end never reaches Google.
 */
class Activity extends AbstractController {

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public static function init() {
		$self = new self();

		add_action( 'rest_api_init', array( $self, 'register_routes' ) );
	}

	/**
	 * Register the routes.
	 *
	 * @return void
	 */
	public function register_routes() {
		$location = array(
			'type'    => 'integer',
			'minimum' => 0,
			'default' => 0,
		);
		$date     = array(
			'type'    => 'string',
			'pattern' => '^\d{4}-\d{2}-\d{2}$',
		);

		register_rest_route(
			$this->namespace,
			'/dashboard/activity',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_item' ),
					'permission_callback' => array( $this, 'permissions_check' ),
					'args'                => $this->args(
						array(
							'location_id' => $location,
							'range'       => array(
								'type'    => 'string',
								'enum'    => array_merge( array_keys( ActivityMath::RANGES ), array( 'custom' ) ),
								'default' => '30D',
							),
							'from'        => $date,
							'to'          => $date,
						)
					),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/dashboard/activity/refresh',
			array(
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'refresh' ),
					'permission_callback' => array( $this, 'google_write_check' ),
					'args'                => $this->args( array( 'location_id' => $location ) ),
				),
			)
		);
	}

	/**
	 * One location's activity for one range.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function get_item( $request ) {
		$location_id = (int) $request->get_param( 'location_id' );

		if ( $location_id && ! LocationRepository::find( $location_id ) ) {
			return $this->not_found( 'location' );
		}

		$report = ActivityReport::for_location(
			$location_id,
			(string) $request->get_param( 'range' ),
			(string) $request->get_param( 'from' ),
			(string) $request->get_param( 'to' ),
			time()
		);

		if ( is_wp_error( $report ) ) {
			return $report;
		}

		return $this->envelope( $report, array( 'location_id' => $location_id ) );
	}

	/**
	 * Read the location's activity from Google again.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function refresh( $request ) {
		$location_id = (int) $request->get_param( 'location_id' );

		if ( $location_id && ! LocationRepository::find( $location_id ) ) {
			return $this->not_found( 'location' );
		}

		$name = ActivityReport::listing( $location_id );

		if ( '' === $name ) {
			return $this->not_found( 'listing' );
		}

		$result = ActivityCache::refresh( $name, time() );

		if ( is_wp_error( $result ) ) {
			return $result;
		}

		return $this->envelope(
			array(
				'refreshed'  => $result['refreshed'],
				'fetched_at' => $result['cached']['fetched_at'],
			),
			array( 'location_id' => $location_id )
		);
	}
}
