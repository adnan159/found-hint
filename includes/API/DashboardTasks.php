<?php
/**
 * Dashboard tasks REST controller.
 *
 * @package FoundHint
 */

namespace FHINT\API;

use FHINT\App\Dashboard\Tasks;
use FHINT\App\Dashboard\TaskState;
use FHINT\App\Location\LocationRepository;
use WP_REST_Server;

defined( 'ABSPATH' ) || exit;

/**
 * The dashboard's To-do card: the tasks FoundHint writes from stored data
 * (`App\Dashboard\Tasks`), and the current user's snoozes and dismissals
 * (`TaskState`, user meta). Nothing here contacts Google.
 */
class DashboardTasks extends AbstractController {

	/**
	 * A task id: the location's row id, then the rule and its subject.
	 */
	const ID_PATTERN = '^[0-9]+:[A-Za-z0-9_:.\-]{1,190}$';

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
			'/dashboard/tasks',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_items' ),
					'permission_callback' => array( $this, 'permissions_check' ),
					'args'                => $this->args(
						array(
							'location_id' => array(
								'type'    => 'integer',
								'minimum' => 0,
								'default' => 0,
							),
						)
					),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'update_item' ),
					'permission_callback' => array( $this, 'permissions_check' ),
					'args'                => $this->args(
						array(
							'id'     => array(
								'type'     => 'string',
								'required' => true,
								'pattern'  => self::ID_PATTERN,
							),
							'action' => array(
								'type'     => 'string',
								'required' => true,
								'enum'     => array( 'snooze', 'dismiss' ),
							),
							'days'   => array(
								'type'    => 'integer',
								'enum'    => TaskState::SNOOZE_DAYS,
								'default' => 1,
							),
						)
					),
				),
			)
		);
	}

	/**
	 * The tasks for a location, as the current user sees them.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function get_items( $request ) {
		$location_id = (int) $request->get_param( 'location_id' );

		if ( $location_id && ! LocationRepository::find( $location_id ) ) {
			return $this->not_found( 'location' );
		}

		return $this->envelope(
			Tasks::for_location( $location_id, get_current_user_id(), time() ),
			array( 'location_id' => $location_id )
		);
	}

	/**
	 * Snooze or dismiss a task for the current user.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response
	 */
	public function update_item( $request ) {
		$id      = (string) $request->get_param( 'id' );
		$user_id = get_current_user_id();

		if ( 'dismiss' === $request->get_param( 'action' ) ) {
			TaskState::dismiss( $user_id, $id );
		} else {
			TaskState::snooze( $user_id, $id, (int) $request->get_param( 'days' ), time() );
		}

		return $this->envelope( array( 'id' => $id ) );
	}
}
