<?php
/**
 * Snoozed and dismissed dashboard tasks.
 *
 * @package FoundHint
 */

namespace FHINT\App\Dashboard;

defined( 'ABSPATH' ) || exit;

/**
 * Each user's own snoozes and dismissals, in user meta — a preference, not
 * business data (docs/DASHBOARD-PLAN.md, decision 4).
 *
 * Stored as task id => until (Unix time; 0 for dismissed). A dismissal is
 * forgotten as soon as its task stops appearing — the problem was fixed —
 * so if the same problem comes back, so does the task. An expired snooze is
 * forgotten too.
 */
class TaskState {

	const META = 'fhint_dashboard_tasks';

	/**
	 * Snooze lengths the dashboard offers, in days.
	 */
	const SNOOZE_DAYS = array( 1, 7 );

	/**
	 * The tasks to show: neither snoozed nor dismissed. Tidies the stored
	 * state on the way.
	 *
	 * @param array[] $tasks   From Tasks::build().
	 * @param int     $user_id User.
	 * @param int     $now     Current Unix time.
	 * @return array[]
	 */
	public static function visible( array $tasks, $user_id, $now ) {
		$state   = self::get( $user_id );
		$present = array_flip( array_column( $tasks, 'id' ) );
		$kept    = self::prune( $state, $present, $now );

		if ( $kept !== $state && $user_id ) {
			update_user_meta( $user_id, self::META, $kept );
		}

		return array_values(
			array_filter(
				$tasks,
				static function ( $task ) use ( $kept ) {
					return ! isset( $kept[ $task['id'] ] );
				}
			)
		);
	}

	/**
	 * Drop what no longer applies: dismissals of tasks that are gone, and
	 * snoozes that have run out.
	 *
	 * @param array<string,int> $state   Task id => until.
	 * @param array<string,int> $present Task ids showing now (as keys).
	 * @param int               $now     Current Unix time.
	 * @return array<string,int>
	 */
	public static function prune( array $state, array $present, $now ) {
		$kept = array();

		foreach ( $state as $id => $until ) {
			if ( ! isset( $present[ $id ] ) ) {
				continue;
			}

			if ( 0 === (int) $until || (int) $until > $now ) {
				$kept[ $id ] = (int) $until;
			}
		}

		return $kept;
	}

	/**
	 * Hide a task for some days.
	 *
	 * @param int    $user_id User.
	 * @param string $id      Task id.
	 * @param int    $days    One of SNOOZE_DAYS.
	 * @param int    $now     Current Unix time.
	 * @return void
	 */
	public static function snooze( $user_id, $id, $days, $now ) {
		$state        = self::get( $user_id );
		$state[ $id ] = $now + (int) $days * DAY_IN_SECONDS;

		update_user_meta( $user_id, self::META, $state );
	}

	/**
	 * Hide a task until its problem goes away and comes back.
	 *
	 * @param int    $user_id User.
	 * @param string $id      Task id.
	 * @return void
	 */
	public static function dismiss( $user_id, $id ) {
		$state        = self::get( $user_id );
		$state[ $id ] = 0;

		update_user_meta( $user_id, self::META, $state );
	}

	/**
	 * A user's stored state.
	 *
	 * @param int $user_id User.
	 * @return array<string,int>
	 */
	private static function get( $user_id ) {
		$state = $user_id ? get_user_meta( $user_id, self::META, true ) : array();

		return is_array( $state ) ? $state : array();
	}
}
