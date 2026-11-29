<?php
/**
 * The Google Business Profile connection.
 *
 * @package FoundHint
 */

namespace FHINT\App\Google;

use FHINT\App\Core\Capabilities;
use FHINT\App\Core\Logger;
use WP_Error;

defined( 'ABSPATH' ) || exit;

/**
 * Owns the connection as a whole: its state, the callback that creates it,
 * and the disconnect that ends it.
 *
 * The state this reports is deliberately coarse — `not_configured`,
 * `disconnected`, `connected`, `needs_reconnect`. A screen showing "expired"
 * as distinct from "revoked" would be describing a difference the operator
 * cannot act on differently; both mean connect again.
 */
class Connection {

	/**
	 * `admin-post.php` action Google returns to. Part of the redirect URI
	 * registered in Google Cloud, so changing it breaks every existing
	 * connection's callback.
	 */
	const CALLBACK_ACTION = 'fhint_google_callback';

	const STATUS_NOT_CONFIGURED = 'not_configured';
	const STATUS_DISCONNECTED   = 'disconnected';
	const STATUS_CONNECTED      = 'connected';
	const STATUS_NEEDS_RECONNECT = 'needs_reconnect';

	/**
	 * Option holding the last failure, so the screen can explain itself
	 * after a redirect.
	 */
	const NOTICE_OPTION = 'fhint_google_notice';

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'admin_post_' . self::CALLBACK_ACTION, array( __CLASS__, 'handle_callback' ) );

		// A session can expire while somebody is on Google's consent screen.
		// Without this, WordPress answers their return with a blank page and
		// the connection is lost for no reason they can see; `auth_redirect()`
		// sends them to log in and then back here to finish.
		add_action( 'admin_post_nopriv_' . self::CALLBACK_ACTION, array( __CLASS__, 'handle_logged_out_callback' ) );
	}

	/**
	 * Google returned somebody who is no longer logged in to WordPress.
	 *
	 * @return void
	 */
	public static function handle_logged_out_callback() {
		// Nothing is recorded here: anybody can reach this URL, and a log
		// row per anonymous request would let a stranger fill the table.
		auth_redirect();
	}

	/**
	 * The connection's state, safe to send to a browser.
	 *
	 * Carries no token, and no client secret — only whether one is stored.
	 *
	 * @return array
	 */
	public static function state() {
		$tokens = Tokens::all();

		return array(
			'status'            => self::status(),
			// True through either route: the site's own Google client, or
			// FoundHint's connect service. The screen only needs to know
			// whether a sign-in can start.
			'configured'        => self::can_connect(),
			'connect_service'   => ConnectService::configured(),
			'client_id_hint'    => Credentials::client_id_hint(),
			'redirect_uri'      => Credentials::redirect_uri(),
			'account_email'     => $tokens['account_email'],
			'connected_at'      => $tokens['connected_at'],
			'expires_at'        => $tokens['expires_at'],
			'scopes'            => '' === $tokens['scope'] ? array() : preg_split( '/\s+/', trim( $tokens['scope'] ) ),
			'can_manage_profile' => Tokens::has_scope( OAuth::SCOPE_BUSINESS ),
			'notice'            => self::take_notice(),
		);
	}

	/**
	 * Whether a Google account is linked to this site at all.
	 *
	 * The business details belong to a Google Business Profile, so they are
	 * shown and changed only while one is linked. "Needs reconnect" still
	 * counts: the account is there, only its permission is short, and
	 * hiding the owner's details over that would look like data loss.
	 *
	 * @return bool
	 */
	public static function is_linked() {
		return Tokens::exists();
	}

	/**
	 * The coarse connection status.
	 *
	 * @return string
	 */
	public static function status() {
		if ( ! self::can_connect() ) {
			return self::STATUS_NOT_CONFIGURED;
		}

		if ( ! Tokens::exists() ) {
			return self::STATUS_DISCONNECTED;
		}

		if ( ! Tokens::has_scope( OAuth::SCOPE_BUSINESS ) ) {
			return self::STATUS_NEEDS_RECONNECT;
		}

		return self::STATUS_CONNECTED;
	}

	/**
	 * Start a connection, returning where to send the operator.
	 *
	 * @return string|WP_Error Authorize URL.
	 */
	public static function start() {
		// The service is preferred when one is configured: it is the route
		// that needs nothing of the operator. A site that has entered its own
		// client keeps using it, so an agency's deliberate choice is not
		// quietly overridden.
		if ( ConnectService::configured() && ! Credentials::configured() ) {
			return ConnectService::start( get_current_user_id() );
		}

		return OAuth::start( get_current_user_id() );
	}

	/**
	 * Whether a sign-in can start at all.
	 *
	 * @return bool
	 */
	public static function can_connect() {
		return Credentials::configured() || ConnectService::configured();
	}

	/**
	 * Handle Google's redirect back.
	 *
	 * Runs on `admin-post.php`, so it is an ordinary authenticated admin
	 * request: the capability check is not optional, and neither is the
	 * nonce. **Nothing is written — no notice, no log row — until the nonce
	 * has been verified**, so a forged link can change nothing on the site.
	 *
	 * @return void
	 */
	// Google (or the connect service) redirects the browser here, so the
	// nonce cannot travel as a form field; it travels in the URL instead:
	// - Direct Google sign-in: inside `state`, which Google returns
	//   unchanged (OAuth::start()).
	// - Connect service: as `_wpnonce` on the return URL this site
	//   registered (ConnectService::return_url()).
	// Both are checked with wp_verify_nonce() in request_verified(), before
	// any other parameter is read. Every value is unslashed and sanitised.
	// phpcs:disable WordPress.Security.NonceVerification.Recommended
	public static function handle_callback() {
		if ( ! Capabilities::current_user_can_manage() ) {
			wp_die(
				esc_html__( 'You do not have permission to manage this.', 'foundhint-local-seo' ),
				'',
				array( 'response' => 403 )
			);
		}

		if ( ! self::request_verified() ) {
			self::reject();
		}

		// The connect service reports a refusal in its own parameter, because
		// Google's `error` never reaches this site on that route — Google
		// answers the service, and the service brings the person home.
		// Believed only when it also matches an attempt this user started
		// here; anything else is refused without being recorded.
		if ( isset( $_GET['fhint_connect_error'] ) ) {
			$session = isset( $_GET['fhint_session'] ) ? sanitize_text_field( wp_unslash( $_GET['fhint_session'] ) ) : '';

			if ( ! ConnectService::abandon( $session, get_current_user_id() ) ) {
				self::reject();
			}

			$declined = 'access_denied' === sanitize_key( wp_unslash( $_GET['fhint_connect_error'] ) );

			self::fail(
				$declined ? 'fhint_connect_access_denied' : 'fhint_connect_failed',
				$declined
					? __( 'Access was declined on the Google consent screen. Nothing has changed.', 'foundhint-local-seo' )
					: __( 'The sign-in did not complete. Please try again.', 'foundhint-local-seo' )
			);
		}

		// Validated inside: session, user and a single-use handoff code.
		if ( isset( $_GET['fhint_handoff'] ) ) {
			self::complete_through_service();
		}

		$state = isset( $_GET['state'] ) ? sanitize_text_field( wp_unslash( $_GET['state'] ) ) : '';

		// The nonce in `state` was verified above; now `state` itself:
		// single use, and bound to the user who began the sign-in here.
		$handshake = OAuth::claim_handshake( $state );

		if ( is_wp_error( $handshake ) ) {
			self::fail( $handshake->get_error_code(), $handshake->get_error_message() );
		}

		// Google reports a declined consent here rather than by not
		// returning, so this is a normal outcome, not an exception.
		if ( isset( $_GET['error'] ) ) {
			self::fail(
				'access_denied',
				__( 'Access was declined on the Google consent screen. Nothing has changed.', 'foundhint-local-seo' )
			);
		}

		$code = isset( $_GET['code'] ) ? sanitize_text_field( wp_unslash( $_GET['code'] ) ) : '';

		if ( '' === $code ) {
			self::fail( 'fhint_google_code_missing', __( 'Google did not return an authorization code.', 'foundhint-local-seo' ) );
		}

		$tokens = OAuth::exchange_code( $code, $handshake['verifier'] );

		if ( is_wp_error( $tokens ) ) {
			self::fail( $tokens->get_error_code(), $tokens->get_error_message() );
		}

		Tokens::save(
			$tokens,
			array(
				'account_email' => OAuth::fetch_account_email( $tokens['access_token'] ),
				'connected_at'  => time(),
			)
		);

		// The event is worth recording; the tokens are not, and are not
		// passed here — see Tokens.
		Logger::log(
			Logger::INFO,
			'google',
			'google.connected',
			__( 'Connected to Google Business Profile.', 'foundhint-local-seo' )
		);

		self::redirect_to_screen( true );
	}

	/**
	 * End the connection.
	 *
	 * The local tokens go whether or not Google confirms, because the
	 * operator asked to disconnect and leaving a usable refresh token
	 * behind would be the wrong way to fail.
	 *
	 * @return array Result, with `revoked` saying whether Google confirmed.
	 */
	public static function disconnect() {
		$refresh_token = Tokens::refresh_token();
		$revoked       = false;

		if ( '' !== $refresh_token ) {
			$result  = OAuth::revoke( $refresh_token );
			$revoked = ! is_wp_error( $result );
		}

		Tokens::clear();

		// The stored profiles describe an account nobody is signed in to any
		// more, and the mappings point at places this site can no longer
		// see. Keeping them would leave the mapping screen showing links it
		// cannot act on. Each location still remembers its own listing
		// (`locations.google_location_name`), so reconnecting the same
		// account links them again rather than importing duplicates.
		GoogleLocationRepository::truncate();

		Logger::log(
			Logger::INFO,
			'google',
			'google.disconnected',
			$revoked
				? __( 'Disconnected from Google Business Profile.', 'foundhint-local-seo' )
				: __( 'Disconnected locally; Google did not confirm the revocation.', 'foundhint-local-seo' )
		);

		return array(
			'revoked' => $revoked,
			'state'   => self::state(),
		);
	}

	/**
	 * A valid access token, refreshing it if necessary.
	 *
	 * Every authenticated call goes through here rather than reading the
	 * stored token, so no caller has to remember that tokens expire.
	 *
	 * @return string|WP_Error
	 */
	public static function access_token() {
		if ( ! Tokens::exists() ) {
			return new WP_Error(
				'fhint_google_not_connected',
				__( 'Connect your Google account first.', 'foundhint-local-seo' ),
				array( 'status' => 409 )
			);
		}

		if ( ! Tokens::is_expired() ) {
			return Tokens::access_token();
		}

		$stored    = Tokens::all();
		$refreshed = 'connect' === $stored['source'] && ConnectService::configured()
			? ConnectService::refresh( $stored['refresh_token'] )
			: OAuth::refresh( $stored['refresh_token'] );

		if ( is_wp_error( $refreshed ) ) {
			// `invalid_grant` on a refresh means the grant is gone for good
			// — revoked in the Google account, or expired after six months
			// unused. Keeping the dead refresh token would leave the screen
			// claiming a connection that cannot come back on its own.
			$google_error = is_array( $refreshed->get_error_data() ) && isset( $refreshed->get_error_data()['google_error'] )
				? $refreshed->get_error_data()['google_error']
				: '';

			if ( 'invalid_grant' === $google_error ) {
				Tokens::clear();

				Logger::log(
					Logger::WARNING,
					'google',
					'google.grant_revoked',
					__( 'Google rejected the stored grant; the connection was cleared.', 'foundhint-local-seo' )
				);
			}

			return $refreshed;
		}

		Tokens::save( $refreshed );

		return Tokens::access_token();
	}

	/**
	 * Whether the callback carries a nonce this site issued to this user.
	 *
	 * The route decides where the nonce is: a connect-service return
	 * (`fhint_handoff` or `fhint_connect_error`) carries `_wpnonce`; a
	 * direct Google return carries it inside `state`. Choosing a route by
	 * sending its parameter gains nothing — each demands its own nonce.
	 *
	 * @return bool
	 */
	public static function request_verified() {
		if ( isset( $_GET['fhint_handoff'] ) || isset( $_GET['fhint_connect_error'] ) ) {
			$nonce = isset( $_GET['_wpnonce'] ) ? sanitize_text_field( wp_unslash( $_GET['_wpnonce'] ) ) : '';
		} else {
			$state = isset( $_GET['state'] ) ? sanitize_text_field( wp_unslash( $_GET['state'] ) ) : '';
			$nonce = OAuth::state_nonce( $state );
		}

		return false !== wp_verify_nonce( $nonce, OAuth::NONCE_ACTION );
	}

	/**
	 * Finish a connection made through FoundHint's connect service.
	 *
	 * The browser arrives carrying a one-time handoff code rather than
	 * Google's authorization code: the code was already exchanged by the
	 * service, which holds the client secret. This site presents the secret
	 * it generated when it started the attempt, collects the tokens once, and
	 * never sees the Google client at all.
	 *
	 * @return void
	 */
	private static function complete_through_service() {
		$handoff = isset( $_GET['fhint_handoff'] ) ? sanitize_text_field( wp_unslash( $_GET['fhint_handoff'] ) ) : '';
		$session = isset( $_GET['fhint_session'] ) ? sanitize_text_field( wp_unslash( $_GET['fhint_session'] ) ) : '';

		$tokens = ConnectService::claim( $session, $handoff, get_current_user_id() );

		if ( is_wp_error( $tokens ) ) {
			self::fail( $tokens->get_error_code(), $tokens->get_error_message() );
		}

		Tokens::save(
			$tokens,
			array(
				'account_email' => OAuth::fetch_account_email( $tokens['access_token'] ),
				'connected_at'  => time(),
				// Remembered so the next refresh goes back to the service:
				// this site has no client secret to renew a token with.
				'source'        => 'connect',
			)
		);

		Logger::log(
			Logger::INFO,
			'google',
			'google.connected',
			__( 'Connected to Google Business Profile.', 'foundhint-local-seo' )
		);

		self::redirect_to_screen( true );
	}

	/**
	 * Record a failure and return to the screen.
	 *
	 * @param string $code    Machine code.
	 * @param string $message Operator-facing sentence.
	 * @return void
	 */
	// phpcs:enable WordPress.Security.NonceVerification.Recommended
	private static function fail( $code, $message ) {
		update_option(
			self::NOTICE_OPTION,
			array(
				'code'    => (string) $code,
				'message' => (string) $message,
			)
		);

		Logger::log( Logger::WARNING, 'google', 'google.connect_failed', (string) $message );

		self::redirect_to_screen();
	}

	/**
	 * Refuse a callback that could not be verified.
	 *
	 * Writes nothing: not the notice, not a log row. Recording it would let
	 * anyone who can get an administrator to open a link choose what the
	 * Google screen says, and add rows to the log.
	 *
	 * @return void
	 */
	private static function reject() {
		wp_die(
			esc_html__( 'That sign-in could not be verified. Please start connecting again from the FoundHint Google screen.', 'foundhint-local-seo' ),
			esc_html__( 'Sign-in not verified', 'foundhint-local-seo' ),
			array(
				'response'  => 403,
				'link_url'  => esc_url( admin_url( 'admin.php?page=' . FHINT_PLUGIN_SLUG . '#/google' ) ),
				'link_text' => esc_html__( 'Back to FoundHint', 'foundhint-local-seo' ),
			)
		);
	}

	/**
	 * Read and clear the stored notice.
	 *
	 * Read-once: a failure explains the redirect that just happened, and
	 * showing it again on the next load would describe an event the
	 * operator has already dealt with.
	 *
	 * @return array|null
	 */
	private static function take_notice() {
		$notice = get_option( self::NOTICE_OPTION, null );

		if ( ! is_array( $notice ) || empty( $notice['message'] ) ) {
			return null;
		}

		delete_option( self::NOTICE_OPTION );

		return array(
			'code'    => isset( $notice['code'] ) ? (string) $notice['code'] : '',
			'message' => (string) $notice['message'],
		);
	}

	/**
	 * Where a successful sign-in lands.
	 *
	 * The first time — no listing belongs to any location here yet — that is
	 * the guided import, because bringing the details across is the whole
	 * reason somebody just connected, and sending them to hunt for it under
	 * a menu would lose most of them. Once a listing is in use, connecting
	 * again is maintenance and returns to the Google screen it started from.
	 *
	 * @return string A hash route.
	 */
	public static function landing_route() {
		foreach ( GoogleLocationRepository::all() as $listing ) {
			if ( (int) $listing['fhint_location_id'] > 0 ) {
				return '#/google';
			}
		}

		return '#/setup/google';
	}

	/**
	 * Send the browser back into the plugin.
	 *
	 * @param bool $connected Whether the sign-in succeeded. A failure always
	 *                        returns to the Google screen, which is where
	 *                        its explanation is shown.
	 * @return void
	 */
	private static function redirect_to_screen( $connected = false ) {
		wp_safe_redirect( admin_url( 'admin.php?page=' . FHINT_PLUGIN_SLUG . ( $connected ? self::landing_route() : '#/google' ) ) );
		exit;
	}
}
