<?php
/**
 * Search terms REST controller.
 *
 * @package FoundHint
 */

namespace FHINT\API;

use FHINT\App\Location\LocationRepository;
use FHINT\App\Performance\SearchTerms as Periods;
use FHINT\App\Performance\SearchTermsReport;
use WP_REST_Server;

defined( 'ABSPATH' ) || exit;

/**
 * The dashboard's Top search terms: the words people searched on Google
 * before a location's listing was shown to them, from the Business Profile
 * Performance API through `SearchTermsReport` (kept a day per month range).
 */
class SearchTerms extends AbstractController {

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
		register_rest_route(
			$this->namespace,
			'/dashboard/search-terms',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_item' ),
					'permission_callback' => array( $this, 'permissions_check' ),
					'args'                => $this->args(
						array(
							'location_id' => array(
								'type'    => 'integer',
								'minimum' => 0,
								'default' => 0,
							),
							'period'      => array(
								'type'    => 'string',
								// PHP stores the keys '1', '2', '3' as integers; the request
								// sends strings, so the enum must be strings too.
								'enum'    => array_map( 'strval', array_keys( Periods::PERIODS ) ),
								'default' => '1',
							),
						)
					),
				),
			)
		);
	}

	/**
	 * One location's top search terms for a period.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function get_item( $request ) {
		$location_id = (int) $request->get_param( 'location_id' );

		if ( $location_id && ! LocationRepository::find( $location_id ) ) {
			return $this->not_found( 'location' );
		}

		return $this->envelope(
			SearchTermsReport::for_location( $location_id, (string) $request->get_param( 'period' ), time() ),
			array( 'location_id' => $location_id )
		);
	}
}
