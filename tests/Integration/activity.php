<?php
/**
 * Customer activity: the cache and the routes, against a real database,
 * with Google answered in-process.
 *
 * Usage: docker exec foundhunt_app php \
 *   /var/www/html/wp-content/plugins/found-hint/tests/Integration/activity.php
 *
 * Runs on its own tables (a swapped prefix) and keeps fake Google tokens in
 * this process only, so the site's own connection is never touched.
 *
 * @package FoundHint
 */

// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals

$fhint_dir = __DIR__;

while ( ! file_exists( $fhint_dir . '/wp-load.php' ) ) {
	$parent = dirname( $fhint_dir );

	if ( $parent === $fhint_dir ) {
		fwrite( STDERR, 'Could not find wp-load.php above ' . __DIR__ . "\n" );
		exit( 1 );
	}

	$fhint_dir = $parent;
}

require_once $fhint_dir . '/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/upgrade.php';

use FHINT\App\Business\BusinessRepository;
use FHINT\App\Google\GoogleLocationRepository;
use FHINT\App\Google\Tokens;
use FHINT\App\Location\LocationRepository;
use FHINT\App\Performance\ActivityCache;
use FHINT\Database\Tables;

global $wpdb;

$GLOBALS['__passed'] = 0;
$GLOBALS['__failed'] = 0;

function check_same( $expected, $actual, $label ) {
	if ( $expected === $actual ) {
		$GLOBALS['__passed']++;
		return;
	}
	$GLOBALS['__failed']++;
	echo "  FAIL  {$label}\n          expected: " . var_export( $expected, true ) . "\n          actual:   " . var_export( $actual, true ) . "\n";
}

$real_prefix   = $wpdb->prefix;
$saved_options = array();

foreach ( array( 'fhint_data_changed_at', 'fhint_settings' ) as $option ) {
	$saved_options[ $option ] = get_option( $option, null );
}

$wpdb->prefix = 'fhacttest_';

register_shutdown_function(
	function () use ( $real_prefix, $saved_options ) {
		global $wpdb;

		ActivityCache::forget( 'locations/act-1' );
		$wpdb->query( "DELETE FROM {$wpdb->options} WHERE option_name LIKE '\\_transient\\_%fhint\\_terms\\_%'" );

		foreach ( array_keys( Tables::all() ) as $key ) {
			$wpdb->query( "DROP TABLE IF EXISTS fhacttest_fhint_{$key}" );
		}

		$wpdb->prefix = $real_prefix;
		wp_cache_flush();

		foreach ( $saved_options as $option => $value ) {
			null === $value ? delete_option( $option ) : update_option( $option, $value, false );
		}

		echo "\nActivity database: {$GLOBALS['__passed']} passed, {$GLOBALS['__failed']} failed\n";
	}
);

FHINT\Database::create_tables();

$fake_tokens = null;
add_filter(
	'pre_option_fhint_google_tokens',
	static function ( $pre ) use ( &$fake_tokens ) {
		return null === $fake_tokens ? $pre : $fake_tokens;
	}
);
add_filter(
	'pre_update_option_fhint_google_tokens',
	static function ( $value, $old ) use ( &$fake_tokens ) {
		$fake_tokens = $value;

		return $old;
	},
	10,
	2
);

Tokens::save(
	array(
		'access_token'  => 'test',
		'refresh_token' => 'test',
		'expires_in'    => 3600,
		'scope'         => 'https://www.googleapis.com/auth/business.manage',
	)
);

BusinessRepository::save( array( 'name' => 'Activity Test Co' ) );
$location = LocationRepository::create(
	array(
		'business_id' => (int) BusinessRepository::get()['id'],
		'name'        => 'Activity Branch',
		'is_primary'  => 1,
	)
);
$loc_id = (int) $location['id'];

// Google: views on every day up to two days ago; the newest days empty.
$requests = array();
$fail     = false;

add_filter(
	'pre_http_request',
	static function ( $pre, $args, $url ) use ( &$requests, &$fail ) {
		if ( false === strpos( (string) $url, ':fetchMultiDailyMetricsTimeSeries' ) ) {
			return $pre;
		}

		$requests[] = (string) $url;

		if ( $fail ) {
			return array(
				'body'     => wp_json_encode( array( 'error' => array( 'message' => 'Quota exceeded' ) ) ),
				'response' => array( 'code' => 429, 'message' => 'Too Many Requests' ),
				'headers'  => array(),
				'cookies'  => array(),
			);
		}

		$values = array();

		for ( $i = 548; $i >= 1; $i-- ) {
			$ts    = time() - $i * DAY_IN_SECONDS;
			$entry = array( 'date' => array( 'year' => (int) gmdate( 'Y', $ts ), 'month' => (int) gmdate( 'n', $ts ), 'day' => (int) gmdate( 'j', $ts ) ) );

			if ( $i > 2 ) {
				$entry['value'] = '3';
			}

			$values[] = $entry;
		}

		return array(
			'body'     => wp_json_encode(
				array(
					'multiDailyMetricTimeSeries' => array(
						array(
							'dailyMetricTimeSeries' => array(
								array(
									'dailyMetric' => 'BUSINESS_IMPRESSIONS_MOBILE_MAPS',
									'timeSeries'  => array( 'datedValues' => $values ),
								),
							),
						),
					),
				)
			),
			'response' => array( 'code' => 200, 'message' => 'OK' ),
			'headers'  => array(),
			'cookies'  => array(),
		);
	},
	10,
	3
);

$admin = get_users( array( 'role' => 'administrator', 'number' => 1 ) );
wp_set_current_user( $admin[0]->ID );

$get = static function ( array $params ) {
	$request = new WP_REST_Request( 'GET', '/fhint/v1/dashboard/activity' );
	$request->set_query_params( $params );
	$response = rest_do_request( $request );

	return array( $response->get_status(), $response->get_data() );
};

// No listing linked: nothing to read, and Google is not asked.
list( $status, $body ) = $get( array( 'location_id' => $loc_id ) );
check_same( 200, $status, 'no listing: the route answers' );
check_same( 'no_listing', $body['data']['state'], 'no listing: says so' );
check_same( 0, count( $requests ), 'no listing: Google is not asked' );

GoogleLocationRepository::upsert(
	array(
		'account_name'       => 'accounts/1',
		'location_name'      => 'locations/act-1',
		'title'              => 'Activity Branch',
		'store_code'         => '',
		'address'            => '',
		'phone'              => '',
		'website'            => '',
		'verification_state' => 'VERIFIED',
		'cid'                => '',
		'payload'            => array(),
	)
);
GoogleLocationRepository::map( 'locations/act-1', $loc_id );
ActivityCache::forget( 'locations/act-1' );

// A failing Google: the card hears why; nothing is cached.
$fail = true;
list( $status, $body ) = $get( array( 'location_id' => $loc_id ) );
check_same( 'error', $body['data']['state'], 'Google failing: the report says it is an error' );
check_same( null, ActivityCache::get( 'locations/act-1' ), 'Google failing: nothing is cached' );
$fail     = false;
$requests = array();

// First view reads Google once; every range after comes from the cache.
list( $status, $body ) = $get( array( 'location_id' => $loc_id, 'range' => '30D' ) );
check_same( 'ready', $body['data']['state'], 'linked: the report is ready' );
check_same( 1, count( $requests ), 'the first view reads Google once' );
check_same( gmdate( 'Y-m-d', time() - 3 * DAY_IN_SECONDS ), $body['data']['latest'], 'reported up to the newest day with a value' );
check_same( 90, $body['data']['totals']['views'], '30 days of 3 views' );
check_same( 0.0, $body['data']['change']['views'], 'the same as the 30 days before' );

list( $status, $body ) = $get( array( 'location_id' => $loc_id, 'range' => '6M' ) );
check_same( 1, count( $requests ), 'another range does not ask Google again' );
check_same( 'week', $body['data']['step'], 'six months is weekly' );
check_same( 180, $body['data']['previous']['days'] ?? null, 'six months: compared with the six months before' );

list( $status, $body ) = $get( array( 'location_id' => $loc_id, 'range' => '1Y' ) );
check_same( null, $body['data']['previous'], 'a year: the year before is past what Google keeps' );
check_same( null, $body['data']['change']['views'], 'a year: so no change is claimed' );

list( $status, $body ) = $get( array( 'location_id' => $loc_id, 'range' => 'custom', 'from' => '2000-01-01', 'to' => '2000-01-02' ) );
check_same( 400, $status, 'a custom range Google cannot have is refused' );

// Refresh: not again within the hour, then again once the hour is up.
$refresh = static function () use ( $loc_id ) {
	$request = new WP_REST_Request( 'POST', '/fhint/v1/dashboard/activity/refresh' );
	$request->set_param( 'location_id', $loc_id );
	$response = rest_do_request( $request );

	return array( $response->get_status(), $response->get_data() );
};

list( $status, $body ) = $refresh();
check_same( 200, $status, 'refresh: answers' );
check_same( false, $body['data']['refreshed'], 'refresh within the hour: not read again' );
check_same( 1, count( $requests ), 'refresh within the hour: Google not asked' );

$cached               = ActivityCache::get( 'locations/act-1' );
$cached['fetched_at'] = gmdate( 'Y-m-d H:i:s', time() - 2 * HOUR_IN_SECONDS );
set_transient( 'fhint_activity_' . md5( 'locations/act-1' ), $cached, HOUR_IN_SECONDS );

list( $status, $body ) = $refresh();
check_same( true, $body['data']['refreshed'], 'refresh after the hour: read again' );
check_same( 2, count( $requests ), 'refresh after the hour: Google asked once more' );

// -- Top search terms ---------------------------------------------------------

use FHINT\App\Performance\SearchTerms;
use FHINT\App\Performance\SearchTermsReport;

$term_requests = array();

add_filter(
	'pre_http_request',
	static function ( $pre, $args, $url ) use ( &$term_requests ) {
		if ( false === strpos( (string) $url, '/searchkeywords/impressions/monthly' ) ) {
			return $pre;
		}

		$term_requests[] = (string) $url;
		parse_str( (string) wp_parse_url( $url, PHP_URL_QUERY ), $query );
		$latest = ( (int) $query['monthlyRange_endMonth_month'] ) === (int) gmdate( 'n', strtotime( gmdate( 'Y-m-01', time() ) . ' -1 month' ) );
		$counts = $latest
			? array(
				array( 'searchKeyword' => 'dentist near me', 'insightsValue' => array( 'value' => '120' ) ),
				array( 'searchKeyword' => 'braces', 'insightsValue' => array( 'threshold' => '15' ) ),
			)
			: array(
				array( 'searchKeyword' => 'dentist near me', 'insightsValue' => array( 'value' => '100' ) ),
			);

		return array(
			'body'     => wp_json_encode( array( 'searchKeywordsCounts' => $counts ) ),
			'response' => array( 'code' => 200, 'message' => 'OK' ),
			'headers'  => array(),
			'cookies'  => array(),
		);
	},
	10,
	3
);

$terms = static function ( $period ) use ( $loc_id ) {
	$request = new WP_REST_Request( 'GET', '/fhint/v1/dashboard/search-terms' );
	$request->set_query_params( array( 'location_id' => $loc_id, 'period' => $period ) );
	$response = rest_do_request( $request );

	return array( $response->get_status(), $response->get_data() );
};

$clear_terms = static function () {
	foreach ( array( 1, 2, 3 ) as $months ) {
		$range = SearchTerms::range( $months, time() );
		delete_transient( SearchTermsReport::key( 'locations/act-1', $range ) );
		delete_transient( SearchTermsReport::key( 'locations/act-1', SearchTerms::previous( $range, $months ) ) );
	}
};

$clear_terms();
list( $status, $body ) = $terms( '1' );
$rows = array_column( $body['data']['rows'] ?? array(), null, 'term' );

check_same( 200, $status, 'search terms: the route answers' );
check_same( 'ready', $body['data']['state'], 'search terms: ready' );
check_same( SearchTerms::range( 1, time() ), $body['data']['months'], 'search terms: last month' );
check_same( 2, count( $term_requests ), 'search terms: this period and the one before, one request each' );
check_same( 20, $rows['dentist near me']['change'] ?? null, 'search terms: change against the month before' );
check_same( true, $rows['braces']['new'] ?? null, 'search terms: a term the month before lacked is new' );
check_same( 15, $rows['braces']['threshold'] ?? null, 'search terms: a small count stays a threshold' );

$terms( '1' );
check_same( 2, count( $term_requests ), 'search terms: the same tab again is kept, Google not asked' );

list( $status, $body ) = $terms( '9' );
check_same( 400, $status, 'search terms: an unknown period is refused' );

// Not connected and nothing cached: the card says to connect.
ActivityCache::forget( 'locations/act-1' );
$fake_tokens = array();
list( $status, $body ) = $get( array( 'location_id' => $loc_id ) );
check_same( 'not_connected', $body['data']['state'], 'not connected: says so' );
check_same( 2, count( $requests ), 'not connected: Google is not asked' );

list( $status, $body ) = $refresh();
check_same( 409, $status, 'not connected: refresh is refused' );

$clear_terms();
list( $status, $body ) = $terms( '1' );
check_same( 'not_connected', $body['data']['state'], 'search terms, not connected: says so' );
check_same( 2, count( $term_requests ), 'search terms, not connected: Google not asked' );

// Capability: the route is for managers only.
wp_set_current_user( 0 );
list( $status, $body ) = $get( array( 'location_id' => $loc_id ) );
check_same( 401, $status, 'logged out: refused' );
