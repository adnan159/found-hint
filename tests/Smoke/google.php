<?php
/**
 * Google Business Profile connection.
 *
 * Run with plain PHP: `php tests/Smoke/google.php`.
 *
 * Google is never called. Every answer comes from the harness queue, which
 * is the point: what needs proving is what this plugin does with an answer
 * — including the answers that are easy to get wrong, like a refresh
 * response that carries no refresh token, and a grant Google has revoked.
 *
 * @package FoundHint
 */

require __DIR__ . '/bootstrap.php';

use FHINT\App\Google\Connection;
use FHINT\App\Core\Secrets;
use FHINT\App\Google\ConnectService;
use FHINT\App\Google\Credentials;
use FHINT\App\Google\OAuth;
use FHINT\App\Google\Tokens;

echo "Google Business Profile\n";

/**
 * Forget everything between cases.
 *
 * @return void
 */
function reset_google() {
	$GLOBALS['__options']       = array();
	$GLOBALS['__transients']    = array();
	$GLOBALS['__http_queue']    = array();
	$GLOBALS['__http_requests'] = array();
	$GLOBALS['__redirects']     = array();
}

/**
 * The arguments of the last HTTP request made.
 *
 * @return array
 */
function last_request() {
	$requests = $GLOBALS['__http_requests'];

	return $requests ? end( $requests ) : array();
}

// -- Status on a fresh install --------------------------------------------
//
// FoundHint ships the address of its own connect service, so an ordinary
// install can sign in the moment it is activated: no client, no secret, and
// nothing in wp-config.php. "Not configured" now means a site that has
// deliberately switched that service off and has no client of its own.

reset_google();

check_same( Connection::STATUS_DISCONNECTED, Connection::status(), 'a fresh install is ready to connect' );
check( ! Credentials::configured(), 'without any Google client of its own' );
check( ConnectService::configured(), 'because the connect service ships with the plugin' );

$state = Connection::state();
check( true === $state['configured'], 'so the screen offers Continue with Google' );
check( true === $state['connect_service'], 'and says which route it will use' );
check_same( '', $state['account_email'], 'no account email yet' );

// Switching the service off, which is what an agency using its own Google
// Cloud project does, brings the old meaning back.
add_filter(
	'fhint_connect_url',
	static function () {
		return '';
	}
);

check( ! ConnectService::configured(), 'a site can switch the connect service off' );
check_same( Connection::STATUS_NOT_CONFIGURED, Connection::status(), 'and is then not configured until it enters a client' );

$GLOBALS['__filters']['fhint_connect_url'] = array();

// Starting a handshake without credentials is refused rather than building
// a URL Google would reject.
$start = OAuth::start( 1 );
check( $start instanceof WP_Error, 'starting without credentials returns an error' );
check_same( 'fhint_google_not_configured', $start->get_error_code(), 'and names the reason' );

// -- Credentials -----------------------------------------------------------

Credentials::save( 'client-id-123.apps.googleusercontent.com', 'secret-value' );

check( Credentials::configured(), 'credentials are configured once both halves are set' );
check_same( Connection::STATUS_DISCONNECTED, Connection::status(), 'status is disconnected once configured' );

// An empty half means "keep what is stored", so the screen can save a new
// client id without the operator re-entering the secret.
Credentials::save( 'client-id-456.apps.googleusercontent.com', '' );
check_same( 'secret-value', Credentials::client_secret(), 'an empty secret keeps the stored one' );
check_same( 'client-id-456.apps.googleusercontent.com', Credentials::client_id(), 'and the new client id is stored' );

// -- The client secret is encrypted at rest ---------------------------------

$fhint_stored = $GLOBALS['__options'][ Credentials::OPTION ]['client_secret'] ?? '';
check( '' === $fhint_stored || Secrets::is_encrypted( $fhint_stored ) || ! Secrets::available(), 'the stored client secret is encrypted' );
check( false === strpos( (string) $fhint_stored, 'secret-value' ) || ! Secrets::available(), 'and the plain secret is not in the option' );
check_same( 'secret-value', Credentials::client_secret(), 'while it reads back intact' );

$GLOBALS['__options'][ Credentials::OPTION ]['client_secret'] = 'legacy-plain';
check_same( 'legacy-plain', Credentials::client_secret(), 'a secret saved before encryption still reads' );
Credentials::save( '', '' );
check( Secrets::is_encrypted( $GLOBALS['__options'][ Credentials::OPTION ]['client_secret'] ) || ! Secrets::available(), 'and is encrypted on the next save' );
check_same( 'legacy-plain', Credentials::client_secret(), 'without changing it' );
Credentials::save( '', 'secret-value' );

// -- The connection state never carries a secret ---------------------------

$state      = Connection::state();
$serialised = json_encode( $state );

check( false === strpos( $serialised, 'secret-value' ), 'state never contains the client secret' );
check( ! array_key_exists( 'client_secret', $state ), 'state has no client_secret key at all' );

// -- Authorize URL ---------------------------------------------------------

reset_google();
Credentials::save( 'client-id-123.apps.googleusercontent.com', 'secret-value' );

// get_current_user_id() is stubbed to 1, so start as that user here.
$url = OAuth::start( 1 );

check( is_string( $url ), 'start() returns a URL' );

$query = array();
parse_str( (string) wp_parse_url( $url, PHP_URL_QUERY ), $query );

check_same( 'code', $query['response_type'], 'asks for an authorization code' );
check_same( 'offline', $query['access_type'], 'asks for offline access, so a refresh token is issued' );
// `consent` so reconnecting issues a refresh token again, and
// `select_account` so somebody signed in to a personal and a business Google
// account can choose which one manages the profile.
check_same( 'select_account consent', $query['prompt'], 'forces consent and offers the account chooser' );
check_same( 'S256', $query['code_challenge_method'], 'uses PKCE with S256' );
check( ! empty( $query['code_challenge'] ), 'sends a code challenge' );
check( ! empty( $query['state'] ), 'sends a state' );
check_same( Credentials::redirect_uri(), $query['redirect_uri'], 'sends this site\'s redirect URI' );
check(
	false !== strpos( $query['scope'], OAuth::SCOPE_BUSINESS ),
	'asks for the business.manage scope'
);

// The verifier is stored server-side and is never in the URL — that is the
// whole point of PKCE.
check(
	false === strpos( $url, $GLOBALS['__transients'][ OAuth::HANDSHAKE_PREFIX . $query['state'] ]['verifier'] ),
	'the PKCE verifier never appears in the authorize URL'
);

// The challenge really is the S256 hash of the stored verifier, not a
// second random value that only looks like one.
$verifier  = $GLOBALS['__transients'][ OAuth::HANDSHAKE_PREFIX . $query['state'] ]['verifier'];
$expected  = rtrim( strtr( base64_encode( hash( 'sha256', $verifier, true ) ), '+/', '-_' ), '=' );

check_same( $expected, $query['code_challenge'], 'the challenge is the S256 hash of the verifier' );

// -- State is single use ---------------------------------------------------

$returned_state = $query['state'];

$first = OAuth::claim_handshake( $returned_state );
check( is_array( $first ), 'a fresh state is claimed successfully' );

$second = OAuth::claim_handshake( $returned_state );
check( $second instanceof WP_Error, 'the same state cannot be claimed twice' );
check_same(
	'fhint_google_state_invalid',
	$second instanceof WP_Error ? $second->get_error_code() : 'claimed-again',
	'a replayed state is rejected as invalid'
);

// An unknown state is refused outright.
$unknown = OAuth::claim_handshake( 'not-a-real-state' );
check( $unknown instanceof WP_Error, 'an unknown state is rejected' );

$missing = OAuth::claim_handshake( '' );
check( $missing instanceof WP_Error, 'a missing state is rejected' );

// -- State carries a WordPress nonce ----------------------------------------

reset_google();
Credentials::save( 'id', 'secret' );

$url = OAuth::start( 1 );
parse_str( (string) wp_parse_url( $url, PHP_URL_QUERY ), $query );

check_same( wp_create_nonce( OAuth::NONCE_ACTION ), OAuth::state_nonce( $query['state'] ), 'state carries a nonce for the callback action' );
check( false !== wp_verify_nonce( OAuth::state_nonce( $query['state'] ), OAuth::NONCE_ACTION ), 'and it verifies with wp_verify_nonce()' );
check_same( '', OAuth::state_nonce( 'no-dot-here' ), 'a state without a nonce yields none' );

// A state whose stored handshake exists but whose nonce was altered.
$tampered = substr( $query['state'], 0, strrpos( $query['state'], '.' ) + 1 ) . 'bad0nce000';
$GLOBALS['__transients'][ OAuth::HANDSHAKE_PREFIX . $tampered ] = $GLOBALS['__transients'][ OAuth::HANDSHAKE_PREFIX . $query['state'] ];

$bad = OAuth::claim_handshake( $tampered );
check( $bad instanceof WP_Error, 'a state with a wrong nonce is refused' );
check_same( 'fhint_google_state_invalid', $bad instanceof WP_Error ? $bad->get_error_code() : 'claimed', 'as invalid' );
check( ! isset( $GLOBALS['__transients'][ OAuth::HANDSHAKE_PREFIX . $tampered ] ), 'and is consumed, so it cannot be retried' );

$good = OAuth::claim_handshake( $query['state'] );
check( is_array( $good ), 'while the untouched state still completes' );

// -- State belongs to the user who started it ------------------------------

reset_google();
Credentials::save( 'id', 'secret' );

$url = OAuth::start( 999 );
parse_str( (string) wp_parse_url( $url, PHP_URL_QUERY ), $query );

// get_current_user_id() is stubbed to 1, so a handshake started by user 999
// must not complete here.
$claim = OAuth::claim_handshake( $query['state'] );
check( $claim instanceof WP_Error, 'a handshake started by another user is refused' );
check_same( 'fhint_google_state_mismatch', $claim->get_error_code(), 'and says so' );

// -- Exchanging a code -----------------------------------------------------

reset_google();
Credentials::save( 'client-id-123', 'secret-value' );

queue_http(
	200,
	array(
		'access_token'  => 'access-1',
		'refresh_token' => 'refresh-1',
		'expires_in'    => 3600,
		'scope'         => OAuth::SCOPE_BUSINESS . ' ' . OAuth::SCOPE_EMAIL,
		'token_type'    => 'Bearer',
	)
);

$tokens = OAuth::exchange_code( 'auth-code', 'verifier-value' );

check( is_array( $tokens ), 'a successful exchange returns the decoded response' );

$request = last_request();

check_same( OAuth::TOKEN_URL, $request['url'], 'the exchange posts to the token endpoint' );
check_same( 'authorization_code', $request['args']['body']['grant_type'], 'as an authorization_code grant' );
check_same( 'verifier-value', $request['args']['body']['code_verifier'], 'sending the PKCE verifier' );
check_same( 'secret-value', $request['args']['body']['client_secret'], 'and the client secret' );

Tokens::save( $tokens, array( 'account_email' => 'owner@example.test', 'connected_at' => 1700000000 ) );

check( Tokens::exists(), 'the connection now exists' );
check_same( Connection::STATUS_CONNECTED, Connection::status(), 'status is connected' );
check( Tokens::has_scope( OAuth::SCOPE_BUSINESS ), 'the business scope is recorded as granted' );
check( ! Tokens::is_expired(), 'a token issued for an hour is not expired' );

$state = Connection::state();
check_same( 'owner@example.test', $state['account_email'], 'state reports the connected account' );

// -- No token ever reaches the browser -------------------------------------

$serialised = json_encode( Connection::state() );

check( false === strpos( $serialised, 'access-1' ), 'state never contains the access token' );
check( false === strpos( $serialised, 'refresh-1' ), 'state never contains the refresh token' );
check( false === strpos( $serialised, 'secret-value' ), 'state never contains the client secret' );

// -- Refresh keeps the refresh token ---------------------------------------
//
// Google's refresh responses carry no refresh token. Overwriting the stored
// one with an empty string would look like success and break the connection
// an hour later, which is the kind of failure nobody traces back here.

$GLOBALS['__options'][ Tokens::OPTION ]['expires_at'] = time() - 10;

check( Tokens::is_expired(), 'an elapsed token reports itself expired' );

queue_http(
	200,
	array(
		'access_token' => 'access-2',
		'expires_in'   => 3600,
		'scope'        => OAuth::SCOPE_BUSINESS . ' ' . OAuth::SCOPE_EMAIL,
	)
);

$token = Connection::access_token();

check_same( 'access-2', $token, 'an expired token is refreshed transparently' );
check_same( 'refresh-1', Tokens::refresh_token(), 'the refresh token survives a refresh that omits it' );
check_same( 'owner@example.test', Tokens::all()['account_email'], 'and so does the account email' );

$request = last_request();
check_same( 'refresh_token', $request['args']['body']['grant_type'], 'the refresh uses a refresh_token grant' );

// A still-valid token is used as-is rather than refreshed on every call.
$before = count( $GLOBALS['__http_requests'] );
$token  = Connection::access_token();

check_same( 'access-2', $token, 'a valid token is returned unchanged' );
check_same( $before, count( $GLOBALS['__http_requests'] ), 'and no request is made for it' );

// -- A revoked grant clears the connection ---------------------------------

$GLOBALS['__options'][ Tokens::OPTION ]['expires_at'] = time() - 10;

queue_http( 400, array( 'error' => 'invalid_grant' ) );

$result = Connection::access_token();

check( $result instanceof WP_Error, 'a revoked grant returns an error' );
check( ! Tokens::exists(), 'and the dead connection is cleared rather than left claiming to work' );
check_same( Connection::STATUS_DISCONNECTED, Connection::status(), 'status falls back to disconnected' );

// -- A transient failure does NOT clear the connection ---------------------
//
// The opposite case, and the more dangerous one to get wrong: a network
// blip must not cost the operator a working connection.

reset_google();
Credentials::save( 'id', 'secret' );
Tokens::save(
	array(
		'access_token'  => 'access-1',
		'refresh_token' => 'refresh-1',
		'expires_in'    => -10,
		'scope'         => OAuth::SCOPE_BUSINESS,
	)
);

queue_http( 500, array( 'error' => 'backendError' ) );

$result = Connection::access_token();

check( $result instanceof WP_Error, 'a server error returns an error' );
check( Tokens::exists(), 'but the connection is kept — a blip is not a revocation' );

// Unreachable host, same rule.
$GLOBALS['__http_queue'][] = new WP_Error( 'http_request_failed', 'down' );

$result = Connection::access_token();

check( $result instanceof WP_Error, 'an unreachable Google returns an error' );
check_same( 'fhint_google_unreachable', $result->get_error_code(), 'reported as unreachable, not as a bad grant' );
check( Tokens::exists(), 'and the connection is still kept' );

// -- Token responses that are not successes --------------------------------

reset_google();
Credentials::save( 'id', 'secret' );

queue_http( 401, array( 'error' => 'invalid_client' ) );
$result = OAuth::exchange_code( 'code', 'verifier' );

check( $result instanceof WP_Error, 'invalid_client is an error' );
check_same( 'invalid_client', $result->get_error_data()['google_error'], 'Google\'s own error code is preserved' );

// A 200 with no access token is a failure, not a success with an empty
// token — the difference decides whether the site thinks it is connected.
queue_http( 200, array( 'token_type' => 'Bearer' ) );
$result = OAuth::exchange_code( 'code', 'verifier' );

check( $result instanceof WP_Error, 'a 200 with no access token is an error' );
check_same( 'fhint_google_token_missing', $result->get_error_code(), 'and says which' );

// Malformed JSON is not mistaken for a grant.
queue_http( 200, 'not json at all' );
$result = OAuth::exchange_code( 'code', 'verifier' );

check( $result instanceof WP_Error, 'a non-JSON body is an error' );

// -- Partial consent -------------------------------------------------------
//
// Google may grant fewer scopes than were asked for and still return 200.
// A connection without business.manage cannot do the thing it exists for.

reset_google();
Credentials::save( 'id', 'secret' );
Tokens::save(
	array(
		'access_token'  => 'access-1',
		'refresh_token' => 'refresh-1',
		'expires_in'    => 3600,
		'scope'         => OAuth::SCOPE_EMAIL,
	)
);

check_same( Connection::STATUS_NEEDS_RECONNECT, Connection::status(), 'a connection missing business.manage needs reconnecting' );
check( false === Connection::state()['can_manage_profile'], 'and reports that it cannot manage the profile' );

// -- Disconnect ------------------------------------------------------------

reset_google();
Credentials::save( 'id', 'secret' );
Tokens::save(
	array(
		'access_token'  => 'access-1',
		'refresh_token' => 'refresh-1',
		'expires_in'    => 3600,
		'scope'         => OAuth::SCOPE_BUSINESS,
	)
);

queue_http( 200, '' );

$result = Connection::disconnect();

check( true === $result['revoked'], 'disconnect reports that Google confirmed' );
check( ! Tokens::exists(), 'the tokens are gone' );
check_same( OAuth::REVOKE_URL, last_request()['url'], 'the revocation went to the revoke endpoint' );
check_same( 'refresh-1', last_request()['args']['body']['token'], 'revoking the refresh token, which ends the whole grant' );

// Credentials survive a disconnect: the operator disconnected an account,
// not their Google Cloud project.
check( Credentials::configured(), 'the client credentials survive a disconnect' );

// Google refusing the revocation must not leave a usable token behind.
Tokens::save(
	array(
		'access_token'  => 'access-1',
		'refresh_token' => 'refresh-1',
		'expires_in'    => 3600,
		'scope'         => OAuth::SCOPE_BUSINESS,
	)
);

$GLOBALS['__http_queue'][] = new WP_Error( 'http_request_failed', 'down' );

$result = Connection::disconnect();

check( false === $result['revoked'], 'a refused revocation is reported' );
check( ! Tokens::exists(), 'but the tokens are cleared locally anyway' );

// -- The stored option holds only what it should ---------------------------

reset_google();
Tokens::save(
	array(
		'access_token'  => 'access-1',
		'refresh_token' => 'refresh-1',
		'expires_in'    => 3600,
		'scope'         => OAuth::SCOPE_BUSINESS,
	)
);

$stored = $GLOBALS['__options'][ Tokens::OPTION ];
ksort( $stored );

check_same(
	// `source` records which route issued these — this site's own Google
	// client, or FoundHint's connect service, which is where a refresh has
	// to go because only it holds the client secret.
	array( 'access_token', 'account_email', 'connected_at', 'expires_at', 'refresh_token', 'scope', 'source', 'token_type' ),
	array_keys( $stored ),
	'the token option holds exactly the expected keys'
);

// -- The connect handshake's secret is not left lying in the database -------
//
// For ten minutes that secret is the one thing that proves this site may
// collect the tokens, so a database dump taken in that window must not carry
// it in the clear.

reset_google();

add_filter(
	'fhint_connect_url',
	static function () {
		return 'https://connect.example.test';
	}
);

queue_http(
	201,
	array(
		'session_id' => 'session-abc',
		'start_url'  => 'https://connect.example.test/v1/start?session=session-abc',
		'expires_in' => 600,
	)
);

$start = ConnectService::start( 7 );

check( ! is_wp_error( $start ), 'a connect handshake starts' );

$stored = $GLOBALS['__transients'][ ConnectService::HANDSHAKE_TRANSIENT ];

check( Secrets::is_encrypted( $stored['secret'] ), 'the stored handshake secret is encrypted' );
check_same( 'session-abc', $stored['session_id'], 'while the session id, which is not a secret, is readable' );

// The hash sent to the service is of the real secret, not of the ciphertext —
// otherwise the exchange would be refused every time.
$sent = json_decode( last_request()['args']['body'], true );

check_same(
	$sent['secret_hash'],
	hash( 'sha256', Secrets::decrypt( $stored['secret'] ) ),
	'and the hash the service holds matches the secret this site can read back'
);

// Collecting the tokens must present the secret itself, not the ciphertext —
// the service compares a hash of the real value and would refuse otherwise.
$plain = Secrets::decrypt( $stored['secret'] );

queue_http(
	200,
	array(
		'access_token'  => 'ya29.from-connect',
		'refresh_token' => '1//from-connect',
		'expires_in'    => 3600,
		'scope'         => OAuth::SCOPE_BUSINESS,
	)
);

// A redirect for another session or another user is refused, and does not
// cancel the attempt this user started: it is consumed only on a match.
$fhint_before = $GLOBALS['__transients'][ ConnectService::HANDSHAKE_TRANSIENT ];
$fhint_wrong  = ConnectService::claim( 'session-other', 'handoff-xyz', 7 );
check_same( 'fhint_connect_session_mismatch', is_wp_error( $fhint_wrong ) ? $fhint_wrong->get_error_code() : 'claimed', 'claim: another session is refused' );
$fhint_wrong = ConnectService::claim( 'session-abc', 'handoff-xyz', 8 );
check_same( 'fhint_connect_wrong_user', is_wp_error( $fhint_wrong ) ? $fhint_wrong->get_error_code() : 'claimed', 'claim: another user is refused' );
check_same( $fhint_before, $GLOBALS['__transients'][ ConnectService::HANDSHAKE_TRANSIENT ] ?? null, 'claim: a refused redirect leaves the attempt in place' );

$claimed = ConnectService::claim( 'session-abc', 'handoff-xyz', 7 );

check( ! is_wp_error( $claimed ), 'the tokens can be collected' );
check_same( 'ya29.from-connect', $claimed['access_token'], 'and come back intact' );

$exchange = json_decode( last_request()['args']['body'], true );

check_same( $plain, $exchange['secret'], 'the secret sent is the real one' );
check( ! Secrets::is_encrypted( $exchange['secret'] ), 'never the stored ciphertext' );
check_same( 'handoff-xyz', $exchange['handoff'], 'with the handoff from the redirect' );
check( ! isset( $GLOBALS['__transients'][ ConnectService::HANDSHAKE_TRANSIENT ] ), 'claim: a matched attempt is consumed' );

// -- An error redirect from the connect service ------------------------------
//
// `fhint_connect_error` is believed only for an attempt this site started,
// for the same user and the same session. Anything else must not be able to
// close the attempt or choose the screen's notice.

$fhint_pending = array( 'session_id' => 'session-abc', 'secret' => 'x', 'user_id' => 7 );

unset( $GLOBALS['__transients'][ ConnectService::HANDSHAKE_TRANSIENT ] );
check( ! ConnectService::abandon( '', 7 ), 'abandon: no attempt pending, the report is not believed' );

$GLOBALS['__transients'][ ConnectService::HANDSHAKE_TRANSIENT ] = $fhint_pending;
check( ! ConnectService::abandon( 'session-abc', 8 ), 'abandon: not for another user' );
check( ! ConnectService::abandon( 'session-other', 7 ), 'abandon: not for another session' );
check( isset( $GLOBALS['__transients'][ ConnectService::HANDSHAKE_TRANSIENT ] ), 'abandon: a refused report leaves the attempt in place' );
check( ConnectService::abandon( 'session-abc', 7 ), 'abandon: the matching attempt is believed' );
check( ! isset( $GLOBALS['__transients'][ ConnectService::HANDSHAKE_TRANSIENT ] ), 'abandon: and is consumed' );

$GLOBALS['__transients'][ ConnectService::HANDSHAKE_TRANSIENT ] = $fhint_pending;
check( ! ConnectService::abandon( '', 7 ), 'abandon: a report naming no session is not believed' );
check( isset( $GLOBALS['__transients'][ ConnectService::HANDSHAKE_TRANSIENT ] ), 'abandon: and leaves the attempt in place' );

$GLOBALS['__filters']['fhint_connect_url'] = array();

// -- The callback is verified by a nonce before anything is acted on -------
//
// Google and the connect service redirect the browser to the callback, so
// the nonce travels in the URL: inside `state` on the direct route, as
// `_wpnonce` on the connect-service route. A request without the right one
// is refused before a notice or a log row can be written.

add_filter(
	'fhint_connect_url',
	static function () {
		return 'https://connect.example.test';
	}
);

$fhint_nonce  = wp_create_nonce( OAuth::NONCE_ACTION );
$fhint_return = ConnectService::return_url();

check( false !== strpos( $fhint_return, 'action=' . Connection::CALLBACK_ACTION ), 'return URL: still the callback action' );
check( false !== strpos( $fhint_return, '&_wpnonce=' . $fhint_nonce ), 'return URL: carries a nonce for this user' );

$_GET = array( 'fhint_handoff' => 'h', 'fhint_session' => 's' );
check( ! Connection::request_verified(), 'callback: a handoff with no nonce is refused' );

$_GET['_wpnonce'] = 'forged';
check( ! Connection::request_verified(), 'callback: a handoff with a forged nonce is refused' );

$_GET['_wpnonce'] = $fhint_nonce;
check( Connection::request_verified(), 'callback: a handoff with this user\'s nonce is verified' );

$GLOBALS['__user_id'] = 2;
check( ! Connection::request_verified(), 'callback: another user\'s nonce is refused' );
unset( $GLOBALS['__user_id'] );

$_GET = array( 'fhint_connect_error' => 'access_denied', 'fhint_session' => 's' );
check( ! Connection::request_verified(), 'callback: a connect error with no nonce is refused' );

$_GET['_wpnonce'] = $fhint_nonce;
check( Connection::request_verified(), 'callback: a connect error with the nonce is verified' );

// The direct route: the nonce is inside `state`; `_wpnonce` does not stand in.
$_GET = array( 'state' => 'abc', 'code' => 'c', '_wpnonce' => $fhint_nonce );
check( ! Connection::request_verified(), 'callback: a state without a nonce is refused, even beside _wpnonce' );

$_GET = array( 'state' => 'abc.' . $fhint_nonce, 'code' => 'c' );
check( Connection::request_verified(), 'callback: a state carrying the nonce is verified' );

$_GET = array();
check( ! Connection::request_verified(), 'callback: a bare request is refused' );

$GLOBALS['__filters']['fhint_connect_url'] = array();

// -- A revoked grant through FoundHint's connect service --------------------
//
// The service answers WordPress-REST style, `{ code, message }`, not Google's
// `{ error }`. Reading only `error` missed `invalid_grant`: the dead
// connection stayed stored and every request failed with Google's raw
// "Token has been expired or revoked." This is the shape the live service
// returns.

reset_google();
Tokens::save(
	array(
		'access_token'  => 'access-1',
		'refresh_token' => 'refresh-1',
		'expires_in'    => -10,
		'scope'         => OAuth::SCOPE_BUSINESS,
	),
	array( 'source' => 'connect' )
);

check( ConnectService::configured() && 'connect' === Tokens::all()['source'], 'a connection made through the connect service refreshes through it' );

queue_http(
	400,
	array(
		'code'    => 'invalid_grant',
		'message' => 'Token has been expired or revoked.',
		'data'    => array( 'status' => 400 ),
	)
);

$result = Connection::access_token();

check( $result instanceof WP_Error, "the service's invalid_grant returns an error" );
check_same( 'Google has withdrawn this connection. Connect again.', $result instanceof WP_Error ? $result->get_error_message() : null, "in the plugin's words, not Google's raw text" );
check( ! Tokens::exists(), 'and the dead connection is cleared' );
check_same( Connection::STATUS_DISCONNECTED, Connection::status(), 'so the screens ask to connect again' );

// Any other refusal from the service keeps the connection.
reset_google();
Tokens::save(
	array(
		'access_token'  => 'access-1',
		'refresh_token' => 'refresh-1',
		'expires_in'    => -10,
		'scope'         => OAuth::SCOPE_BUSINESS,
	),
	array( 'source' => 'connect' )
);

queue_http( 429, array( 'code' => 'rate_limited', 'message' => 'Slow down.' ) );

$result = Connection::access_token();

check_same( "FoundHint's connect service is busy. Try again in a minute.", $result instanceof WP_Error ? $result->get_error_message() : null, 'a busy service is named as busy' );
check( Tokens::exists(), 'and does not cost the connection' );

finish( 'Google Business Profile' );
