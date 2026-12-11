<?php
/**
 * The dashboard's score trend.
 *
 * Run with plain PHP: `php tests/Smoke/dashboard.php`.
 *
 * `Trend::calculate()` takes the runs as an argument, so every rule about
 * what the card may claim is checked here without a database. The rule
 * that matters most: never say "in the last 30 days" about a history that
 * is shorter than that.
 *
 * @package FoundHint
 */

require __DIR__ . '/bootstrap.php';

if ( ! defined( 'DAY_IN_SECONDS' ) ) {
	define( 'DAY_IN_SECONDS', 86400 );
}

use FHINT\App\Audit\Trend;

echo "Dashboard trend\n";

$now = strtotime( '2026-09-16 12:00:00 UTC' );

/**
 * A run completed some days before now.
 *
 * @param int $id       Id.
 * @param int $score    Score.
 * @param int $days_ago Days before now.
 * @return array
 */
function run_ago( $id, $score, $days_ago ) {
	global $now;

	return array(
		'id'           => $id,
		'score'        => $score,
		'completed_at' => gmdate( 'Y-m-d H:i:s', $now - (int) round( $days_ago * DAY_IN_SECONDS ) ),
	);
}

// -- Not enough history is not a trend --------------------------------------

$none = Trend::calculate( array(), $now );
check( null === $none['delta'], 'no runs means no delta' );

$one = Trend::calculate( array( run_ago( 1, 78, 0 ) ), $now );
check( null === $one['delta'], 'a single run means no delta, rather than a claimed "+0"' );
check( false === $one['covers_full_window'], 'and no claim about the window' );

// -- A full window ------------------------------------------------------------

$full = Trend::calculate(
	array(
		run_ago( 3, 84, 0 ),
		run_ago( 2, 80, 12 ),
		run_ago( 1, 78, 31 ),
	),
	$now
);

check_same( 6, $full['delta'], 'the delta compares the latest run with one from a full window ago' );
check_same( 78, $full['baseline_score'], 'naming the score it compared against' );
check( true === $full['covers_full_window'], 'and says the comparison really spans 30 days' );

// The newest run that is at least a window old is the baseline — not the
// oldest thing kept, which could be a year back.
$long = Trend::calculate(
	array(
		run_ago( 4, 90, 0 ),
		run_ago( 3, 85, 35 ),
		run_ago( 2, 60, 200 ),
		run_ago( 1, 40, 365 ),
	),
	$now
);

check_same( 85, $long['baseline_score'], 'the baseline is the newest run at least 30 days old' );
check_same( 5, $long['delta'], 'so the delta is "over the last 30 days", not "since the beginning"' );

// -- A shorter history says so ------------------------------------------------

$short = Trend::calculate(
	array(
		run_ago( 2, 84, 0 ),
		run_ago( 1, 78, 6 ),
	),
	$now
);

check_same( 6, $short['delta'], 'a history shorter than the window still gives a delta' );
check( false === $short['covers_full_window'], 'but admits it does not cover 30 days' );
check_same( run_ago( 1, 78, 6 )['completed_at'], $short['baseline_completed_at'], 'and says which date it compared against' );

// With several recent runs and none old enough, compare against the oldest.
$recent = Trend::calculate(
	array(
		run_ago( 3, 88, 0 ),
		run_ago( 2, 70, 2 ),
		run_ago( 1, 60, 9 ),
	),
	$now
);

check_same( 60, $recent['baseline_score'], 'without a full window, the oldest run is the baseline' );
check_same( 28, $recent['delta'], 'giving the largest honest comparison available' );

// -- Direction ----------------------------------------------------------------

$down = Trend::calculate( array( run_ago( 2, 70, 0 ), run_ago( 1, 82, 40 ) ), $now );
check_same( -12, $down['delta'], 'a falling score gives a negative delta' );

$flat = Trend::calculate( array( run_ago( 2, 82, 0 ), run_ago( 1, 82, 40 ) ), $now );
check_same( 0, $flat['delta'], 'an unchanged score gives zero, which is a measurement here' );

// -- Order is decided by completion time, not by the order given ---------------

$shuffled = Trend::calculate(
	array(
		run_ago( 1, 78, 31 ),
		run_ago( 3, 84, 0 ),
		run_ago( 2, 80, 12 ),
	),
	$now
);

check_same( 6, $shuffled['delta'], 'runs given out of order are sorted by when they finished' );

// A row inserted later but completed earlier must not be taken as the latest.
$out_of_order = Trend::calculate(
	array(
		array( 'id' => 99, 'score' => 50, 'completed_at' => gmdate( 'Y-m-d H:i:s', $now - 40 * DAY_IN_SECONDS ) ),
		array( 'id' => 1, 'score' => 80, 'completed_at' => gmdate( 'Y-m-d H:i:s', $now ) ),
	),
	$now
);

check_same( 30, $out_of_order['delta'], 'the latest run is the one that finished last, not the highest id' );

// -- Bad rows are ignored, not fatal -------------------------------------------

$dirty = Trend::calculate(
	array(
		run_ago( 3, 84, 0 ),
		array( 'id' => 2, 'score' => 10, 'completed_at' => '' ),
		array( 'id' => 5, 'score' => 10, 'completed_at' => 'not a date' ),
		run_ago( 1, 78, 31 ),
	),
	$now
);

check_same( 6, $dirty['delta'], 'runs with no usable completion time are skipped' );

// Exactly on the boundary counts as a full window.
$edge = Trend::calculate( array( run_ago( 2, 84, 0 ), run_ago( 1, 78, 30 ) ), $now );
check( true === $edge['covers_full_window'], 'a run exactly 30 days old covers the window' );

// -- Profile completeness: "category or city in the description" ----------

use FHINT\App\Dashboard\Completeness;
use FHINT\App\Dashboard\ReviewSummary;

check( Completeness::mentions( 'The best Dentist in town.', array( 'dentist', '' ) ), 'the main category counts, ignoring case' );
check( Completeness::mentions( 'Open late in austin.', array( 'Dentist', 'Austin' ) ), 'the city counts' );
check( ! Completeness::mentions( 'Friendly family practice.', array( 'Dentist', 'Austin' ) ), 'neither named: not mentioned' );
check( ! Completeness::mentions( '', array( 'Dentist' ) ), 'an empty description names nothing' );
check( ! Completeness::mentions( 'Anything at all.', array( '', '  ' ) ), 'empty words never match' );

// -- Reviews per month: the last six calendar months, ending this one ------

check_same(
	array( '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09' ),
	ReviewSummary::month_keys( $now ),
	'six months, oldest first, ending with the current one'
);
check_same(
	array( '2025-10', '2025-11', '2025-12', '2026-01', '2026-02', '2026-03' ),
	ReviewSummary::month_keys( strtotime( '2026-03-31 23:00:00 UTC' ) ),
	'the months cross the year boundary'
);

// -- Customer activity: Google's days, windows and changes ----------------

use FHINT\App\Google\Performance;
use FHINT\App\Performance\Activity;

$fhint_google = Performance::parse(
	array(
		'multiDailyMetricTimeSeries' => array(
			array(
				'dailyMetricTimeSeries' => array(
					array(
						'dailyMetric' => 'BUSINESS_IMPRESSIONS_MOBILE_MAPS',
						'timeSeries'  => array(
							'datedValues' => array(
								array( 'date' => array( 'year' => 2026, 'month' => 12, 'day' => 1 ), 'value' => '4' ),
								array( 'date' => array( 'year' => 2026, 'month' => 12, 'day' => 2 ) ),
								array( 'date' => array( 'year' => 2026, 'month' => 12, 'day' => 3 ), 'value' => '2' ),
								array( 'date' => array( 'year' => 2026, 'month' => 12, 'day' => 4 ) ),
							),
						),
					),
					array(
						'dailyMetric' => 'BUSINESS_IMPRESSIONS_DESKTOP_SEARCH',
						'timeSeries'  => array(
							'datedValues' => array(
								array( 'date' => array( 'year' => 2026, 'month' => 12, 'day' => 1 ), 'value' => '1' ),
							),
						),
					),
					array(
						'dailyMetric' => 'CALL_CLICKS',
						'timeSeries'  => array( 'datedValues' => array( array( 'date' => array( 'year' => 2026, 'month' => 12, 'day' => 3 ), 'value' => '1' ) ) ),
					),
					array(
						'dailyMetric' => 'SOMETHING_NEW',
						'timeSeries'  => array( 'datedValues' => array( array( 'date' => array( 'year' => 2026, 'month' => 12, 'day' => 5 ), 'value' => '9' ) ) ),
					),
				),
			),
		),
	)
);

check_same( null, $fhint_google['2026-12-02']['BUSINESS_IMPRESSIONS_MOBILE_MAPS'], 'a day Google sent without a value is null, not 0' );
check( ! isset( $fhint_google['2026-12-05'] ), 'a metric this plugin does not use is ignored' );
check( false !== strpos( Performance::query( '2026-12-01', '2026-12-04' ), 'dailyMetrics=CALL_CLICKS&dailyMetrics=' ), 'each metric is its own repeated parameter' );

$fhint_days = Activity::from_google( $fhint_google );

check_same( '2026-12-03', $fhint_days['latest'], 'reported up to the newest day with any value' );
check( ! isset( $fhint_days['days']['2026-12-04'] ), 'days after it are not reported yet, and left out' );
check_same( 0, $fhint_days['days']['2026-12-02']['views'], 'an empty day before it is a quiet day: 0' );
check_same( 5, $fhint_days['days']['2026-12-01']['views'], 'the impression metrics add up to views' );
check_same( 1, $fhint_days['days']['2026-12-03']['calls'], 'calls are their own figure' );
check_same( null, Activity::from_google( array( '2026-12-01' => array( 'CALL_CLICKS' => null ) ) )['latest'], 'nothing reported: no latest day' );

check_same( array( 'from' => '2026-11-09', 'to' => '2026-12-08', 'days' => 30 ), Activity::window( '30D', '2026-12-08' ), 'a range ends on the newest reported day' );
check_same( null, Activity::window( '5Y', '2026-12-08' ), 'an unknown range is refused' );
check_same( array( 'from' => '2026-10-01', 'to' => '2026-12-08', 'days' => 69 ), Activity::window( 'custom', '2026-12-08', '2026-10-01', '2026-12-31' ), 'a custom range is cut at the newest reported day' );
check_same( '2025-06-09', Activity::window( 'custom', '2026-12-08', '2020-01-01', '2026-01-01' )['from'], 'and starts no earlier than Google keeps' );
check_same( null, Activity::window( 'custom', '2026-12-08', '2026-12-05', '2026-12-01' ), 'a backwards custom range is refused' );

check_same( array( 'from' => '2026-10-10', 'to' => '2026-11-08', 'days' => 30 ), Activity::previous( Activity::window( '30D', '2026-12-08' ), '2026-12-08' ), 'the period before has the same length' );
check_same( null, Activity::previous( Activity::window( '1Y', '2026-12-08' ), '2026-12-08' ), 'no period before when it would reach past what Google keeps' );

check_same( -20.0, Activity::change( 80, 100 ), 'change is a percentage of the period before' );
check_same( null, Activity::change( 5, 0 ), 'nothing before: no percentage' );

$fhint_window = array( 'from' => '2026-12-01', 'to' => '2026-12-03', 'days' => 3 );
check_same( array( 'views' => 7, 'calls' => 1, 'directions' => 0, 'clicks' => 0 ), Activity::totals( $fhint_days['days'], $fhint_window ), 'totals add up the window' );
check_same( 3, count( Activity::points( $fhint_days['days'], $fhint_window ) ), 'a short window has a point a day' );

$fhint_long = Activity::points( array(), Activity::window( '3M', '2026-12-08' ) );
check_same( 90, count( $fhint_long ), 'up to 92 days the trend is daily' );
$fhint_weeks = Activity::points( array(), Activity::window( '6M', '2026-12-08' ) );
check_same( 26, count( $fhint_weeks ), 'past 92 days it is weekly' );
check_same( '2026-12-08', $fhint_weeks[25]['to'], 'and the last week ends on the newest day' );

// -- Top search terms: months, ordering, change and "new" ------------------

use FHINT\App\Google\SearchKeywords;
use FHINT\App\Performance\SearchTerms;

$fhint_terms = SearchKeywords::parse(
	array(
		'searchKeywordsCounts' => array(
			array( 'searchKeyword' => 'dentist near me', 'insightsValue' => array( 'value' => '1840' ) ),
			array( 'searchKeyword' => 'emergency dentist', 'insightsValue' => array( 'value' => '112' ) ),
			array( 'searchKeyword' => 'teeth whitening', 'insightsValue' => array( 'value' => '76' ) ),
			array( 'searchKeyword' => 'zahnarzt', 'insightsValue' => array( 'threshold' => '15' ) ),
			array( 'searchKeyword' => 'braces', 'insightsValue' => array( 'threshold' => '15' ) ),
			array( 'searchKeyword' => '', 'insightsValue' => array( 'value' => '5' ) ),
			array( 'searchKeyword' => 'no figure at all' ),
		),
	)
);

check_same( array( 'value' => 1840, 'threshold' => null ), $fhint_terms['dentist near me'], 'a counted term keeps its count' );
check_same( array( 'value' => null, 'threshold' => 15 ), $fhint_terms['zahnarzt'], 'a small one is only "fewer than 15"' );
check( ! isset( $fhint_terms[''] ) && ! isset( $fhint_terms['no figure at all'] ), 'a term with no name or no figure is dropped' );
check( false !== strpos( SearchKeywords::query( '2026-09', '2026-11' ), 'monthlyRange.startMonth.month=9&monthlyRange.endMonth.year=2026&monthlyRange.endMonth.month=11' ), 'the month range is sent as Google names it' );

$fhint_dec = strtotime( '2026-12-11 10:00:00 UTC' );
check_same( array( 'from' => '2026-11', 'to' => '2026-11' ), SearchTerms::range( 1, $fhint_dec ), 'last month is the month before this one' );
check_same( array( 'from' => '2026-09', 'to' => '2026-11' ), SearchTerms::range( 3, $fhint_dec ), 'three months end with last month' );
check_same( array( 'from' => '2025-12', 'to' => '2025-12' ), SearchTerms::range( 1, strtotime( '2026-01-05 UTC' ) ), 'in January, last month is last year\'s December' );
check_same( array( 'from' => '2026-06', 'to' => '2026-08' ), SearchTerms::previous( SearchTerms::range( 3, $fhint_dec ), 3 ), 'the period before has as many months' );

$fhint_rows = SearchTerms::rows(
	$fhint_terms,
	array(
		'dentist near me'   => array( 'value' => 1600, 'threshold' => null ),
		'emergency dentist' => array( 'value' => null, 'threshold' => 15 ),
		'braces'            => array( 'value' => null, 'threshold' => 15 ),
	)
);

check_same( array( 'dentist near me', 'emergency dentist', 'teeth whitening', 'braces', 'zahnarzt' ), array_column( $fhint_rows, 'term' ), 'counted terms first, biggest first; then the small ones, A to Z' );
check_same( 15, $fhint_rows[0]['change'], 'change is a whole percentage against the period before' );
check_same( null, $fhint_rows[1]['change'], 'no change when the period before only had "fewer than 15"' );
check_same( true, $fhint_rows[2]['new'], 'a term the period before did not have is new' );
check_same( false, $fhint_rows[3]['new'], 'one it had is not' );
check_same( false, SearchTerms::rows( $fhint_terms, array() )[0]['new'], 'nothing to compare with: nothing is called new' );

$fhint_many = array();
for ( $i = 1; $i <= 14; $i++ ) {
	$fhint_many[ "term {$i}" ] = array( 'value' => $i, 'threshold' => null );
}
check_same( 10, count( SearchTerms::rows( $fhint_many, array() ) ), 'at most ten rows' );

check_same( 'not_ready', SearchTerms::empty_state( strtotime( '2026-12-04 UTC' ) ), 'empty early in the month: not published yet' );
check_same( 'empty', SearchTerms::empty_state( strtotime( '2026-12-20 UTC' ) ), 'empty later on: no searches' );
check_same( '2025-11', SearchTerms::shift( '2026-02', -3 ), 'months shift across a year' );

// -- To-do: the rules, and what a snooze or dismissal keeps ----------------

use FHINT\App\Dashboard\Tasks;
use FHINT\App\Dashboard\TaskState;

$fhint_now   = strtotime( '2026-12-11 10:00:00 UTC' );
$fhint_long  = str_repeat( 'We fix teeth in Dhaka every day. ', 10 );
$fhint_facts = array(
	'location_id'  => 4,
	'gaps'         => array(
		array( 'id' => 'phone', 'passed' => true, 'screen' => 'business', 'tab' => 'info' ),
		array( 'id' => 'logo', 'passed' => false, 'screen' => 'business', 'tab' => 'media' ),
		array( 'id' => 'description', 'passed' => false, 'screen' => 'business', 'tab' => 'info' ),
		array( 'id' => 'recent_posts', 'passed' => false, 'screen' => 'posts', 'tab' => '' ),
	),
	'description'  => $fhint_long,
	'city'         => 'Dhaka',
	'linked'       => true,
	'unanswered'   => array(
		array( 'review_id' => 'new2', 'star_rating' => 2 ),
		array( 'review_id' => 'mid5', 'star_rating' => 5 ),
		array( 'review_id' => 'old1', 'star_rating' => 1 ),
	),
	'last_post_at' => '2026-12-08 09:00:00',
);
$fhint_tasks = Tasks::build( $fhint_facts, $fhint_now );
$fhint_ids   = array_column( $fhint_tasks, 'id' );

check_same( array( '4:gap:logo', '4:low-review:old1', '4:unanswered' ), $fhint_ids, 'a gap, the oldest unhappy review, the reply count; urgent first' );
check_same( 3, $fhint_tasks[2]['count'], 'every review waiting counts' );

$fhint_facts['unanswered'] = array( array( 'review_id' => 'mid5', 'star_rating' => 5 ) );
check( ! in_array( 'low_review', array_column( Tasks::build( $fhint_facts, $fhint_now ), 'type' ), true ), 'no unhappy review waiting: no review task' );

$fhint_short = $fhint_facts;
$fhint_short['description'] = 'Dentist in Dhaka.';
$fhint_desc = array_values( array_filter( Tasks::build( $fhint_short, $fhint_now ), function ( $t ) { return 'description' === $t['type']; } ) );
check( isset( $fhint_desc[0] ) && $fhint_desc[0]['short'] && $fhint_desc[0]['has_city'], 'a short description needs work' );

$fhint_nocity = $fhint_facts;
$fhint_nocity['city'] = 'Chittagong';
$fhint_desc = array_values( array_filter( Tasks::build( $fhint_nocity, $fhint_now ), function ( $t ) { return 'description' === $t['type']; } ) );
check( isset( $fhint_desc[0] ) && ! $fhint_desc[0]['short'] && ! $fhint_desc[0]['has_city'], 'a long one without the city needs work' );

$fhint_empty = $fhint_facts;
$fhint_empty['description'] = '  ';
check( in_array( 'description_missing', array_column( Tasks::build( $fhint_empty, $fhint_now ), 'type' ), true ), 'no description at all: write one' );

$fhint_old = $fhint_facts;
$fhint_old['last_post_at'] = '2026-11-06 05:18:45';
$fhint_post = array_values( array_filter( Tasks::build( $fhint_old, $fhint_now ), function ( $t ) { return 'no_post' === $t['type']; } ) );
check_same( 35, $fhint_post[0]['days'] ?? null, 'no post for over a week: says how many days' );
check( ! in_array( 'no_post', array_column( Tasks::build( $fhint_facts, $fhint_now ), 'type' ), true ), 'posted three days ago: no post task' );

$fhint_never = $fhint_facts;
$fhint_never['last_post_at'] = null;
$fhint_post = array_values( array_filter( Tasks::build( $fhint_never, $fhint_now ), function ( $t ) { return 'no_post' === $t['type']; } ) );
check( isset( $fhint_post[0] ) && null === $fhint_post[0]['days'], 'never posted: a post task with no day count' );

$fhint_never['linked'] = false;
check( ! in_array( 'no_post', array_column( Tasks::build( $fhint_never, $fhint_now ), 'type' ), true ), 'no listing: posts are not asked for' );

$fhint_state = array(
	'4:gap:logo'    => 0,
	'4:unanswered'  => $fhint_now + 3600,
	'4:no-post'     => $fhint_now - 1,
	'4:gap:website' => 0,
);
$fhint_present = array_flip( array( '4:gap:logo', '4:unanswered', '4:no-post' ) );
check_same( array( '4:gap:logo' => 0, '4:unanswered' => $fhint_now + 3600 ), TaskState::prune( $fhint_state, $fhint_present, $fhint_now ), 'kept: a dismissal still showing, a snooze still running; dropped: a run-out snooze and a fixed problem' );

finish( 'Dashboard trend' );
