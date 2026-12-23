
// ==========================================
// MY FIRST WEBSITE - AUTHENTICATION & VOTING
// ==========================================


// SUPABASE CONNECTION CHECK

if (typeof supabaseClient === 'undefined') {
    console.error('Supabase is not connected. Check supabase.js.');
}


// ==========================================
// ELEMENTS
// ==========================================

const authScreen = document.getElementById('auth-screen');
const protectedContent = document.getElementById('protected-content');

const registerForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');
const surveyForm = document.getElementById('survey-form');

const authMessage = document.getElementById('auth-message');
const welcomeUser = document.getElementById('welcome-user');
const signoutButton = document.getElementById('signout-button');

const authContainer = authScreen
    ? authScreen.querySelector('.auth-container')
    : null;

let currentUser = null;
let isPasswordRecoveryMode =
    window.location.hash.includes('type=recovery');


// ==========================================
// AUTHENTICATION MESSAGES
// ==========================================

function showAuthMessage(message, type) {

    if (!authMessage) return;

    authMessage.textContent = message;
    authMessage.hidden = false;

    authMessage.style.color =
        type === 'error' ? '#b42318' : '#218c55';

    authMessage.style.background =
        type === 'error' ? '#fdecec' : '#e9f8ef';
}

function clearAuthMessage() {

    if (!authMessage) return;

    authMessage.textContent = '';
    authMessage.hidden = true;
}


// ==========================================
// SHOW PROTECTED WEBSITE
// ==========================================

function showProtectedWebsite(user) {

    currentUser = user;

    if (authScreen) {
        authScreen.hidden = true;
    }

    if (protectedContent) {
        protectedContent.hidden = false;
    }

    if (welcomeUser) {

        const username =
            user.user_metadata?.username || user.email;

        welcomeUser.textContent = 'Welcome, ' + username + '!';
    }

    clearAuthMessage();

    console.log('Website unlocked for:', user.email);
}


// ==========================================
// SHOW AUTHENTICATION SCREEN
// ==========================================

function showAuthenticationScreen() {

    currentUser = null;

    if (authScreen) {
        authScreen.hidden = false;
    }

    if (protectedContent) {
        protectedContent.hidden = true;
    }

    if (welcomeUser) {
        welcomeUser.textContent = '';
    }
}


// ==========================================
// PASSWORD RECOVERY SCREEN
// ==========================================

let recoveryPanel = null;

function createPasswordRecoveryScreen() {

    if (recoveryPanel) return;

    recoveryPanel = document.createElement('div');

    recoveryPanel.className = 'auth-card';
    recoveryPanel.id = 'password-recovery-panel';

    recoveryPanel.style.width = '100%';
    recoveryPanel.style.maxWidth = '480px';
    recoveryPanel.style.margin = '25px auto';
    recoveryPanel.style.borderTop = '6px solid #45205f';

    recoveryPanel.innerHTML = `
        <h2 style="color:#45205f; margin-bottom:10px;">
            Create a New Password
        </h2>

        <p style="color:#777; margin-bottom:25px;">
            Enter your new password below.
        </p>

        <form id="password-recovery-form">

            <div class="form-group">
                <label for="new-password">
                    New Password
                </label>

                <input
                    type="password"
                    id="new-password"
                    placeholder="Enter your new password"
                    required
                    minlength="6"
                >
            </div>

            <div class="form-group">
                <label for="confirm-new-password">
                    Confirm New Password
                </label>

                <input
                    type="password"
                    id="confirm-new-password"
                    placeholder="Confirm your new password"
                    required
                    minlength="6"
                >
            </div>

            <button
                type="submit"
                id="update-password-button"
                style="
                    width:100%;
                    padding:14px;
                    border:none;
                    border-radius:10px;
                    background:#45205f;
                    color:white;
                    font-size:1rem;
                    font-weight:600;
                    cursor:pointer;
                "
            >
                Update Password
            </button>

        </form>

        <p
            id="recovery-message"
            role="status"
            aria-live="polite"
            style="margin-top:18px;"
        ></p>
    `;

    if (authScreen) {
        authScreen.appendChild(recoveryPanel);
    }

    const recoveryForm =
        document.getElementById('password-recovery-form');

    recoveryForm.addEventListener('submit', async function (event) {

        event.preventDefault();

        const newPassword =
            document.getElementById('new-password').value;

        const confirmNewPassword =
            document.getElementById('confirm-new-password').value;

        const updateButton =
            document.getElementById('update-password-button');

        const recoveryMessage =
            document.getElementById('recovery-message');

        if (newPassword.length < 6) {

            recoveryMessage.textContent =
                'Your password must contain at least 6 characters.';

            recoveryMessage.style.color = '#b42318';

            return;
        }

        if (newPassword !== confirmNewPassword) {

            recoveryMessage.textContent =
                'Your passwords do not match. Please try again.';

            recoveryMessage.style.color = '#b42318';

            return;
        }

        try {

            updateButton.disabled = true;
            updateButton.textContent = 'Updating Password...';

            const { error } =
                await supabaseClient.auth.updateUser({
                    password: newPassword
                });

            if (error) throw error;

            isPasswordRecoveryMode = false;

            recoveryMessage.textContent =
                'Your password has been updated successfully!';

            recoveryMessage.style.color = '#218c55';

            // Sign out so the member can sign in with the new password.

            await supabaseClient.auth.signOut();

            // Remove the recovery token from the browser address.

            window.history.replaceState(
                null,
                document.title,
                window.location.pathname + window.location.search
            );

            if (recoveryPanel) {
                recoveryPanel.hidden = true;
            }

            if (authContainer) {
                authContainer.hidden = false;
            }

            showAuthenticationScreen();

            showAuthMessage(
                'Password updated successfully! You can now sign in using your new password.',
                'success'
            );

        } catch (error) {

            console.error('Password update error:', error);

            recoveryMessage.textContent =
                error.message || 'Unable to update your password.';

            recoveryMessage.style.color = '#b42318';

        } finally {

            updateButton.disabled = false;
            updateButton.textContent = 'Update Password';
        }
    });
}


function showPasswordRecoveryScreen() {

    isPasswordRecoveryMode = true;

    createPasswordRecoveryScreen();

    showAuthenticationScreen();

    if (authContainer) {
        authContainer.hidden = true;
    }

    if (recoveryPanel) {
        recoveryPanel.hidden = false;
    }

    clearAuthMessage();

    console.log('Password recovery screen opened.');
}


// ==========================================
// SHOW / HIDE PASSWORD
// ==========================================

document.querySelectorAll('.toggle-password').forEach(function (button) {

    button.addEventListener('click', function () {

        const targetId = this.dataset.target;

        const passwordInput =
            document.getElementById(targetId);

        const icon = this.querySelector('i');

        if (!passwordInput) return;

        if (passwordInput.type === 'password') {

            passwordInput.type = 'text';

            if (icon) {
                icon.classList.replace('fa-eye', 'fa-eye-slash');
            }

        } else {

            passwordInput.type = 'password';

            if (icon) {
                icon.classList.replace('fa-eye-slash', 'fa-eye');
            }
        }
    });
});


// ==========================================
// PASSWORD STRENGTH CHECKER
// ==========================================

const passwordField =
    document.getElementById('register-password');

const strengthText =
    document.getElementById('register-strength-text');

if (passwordField && strengthText) {

    passwordField.addEventListener('input', function () {

        const password = this.value;
        let score = 0;

        if (password.length >= 6) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        strengthText.className = '';

        if (password.length === 0) {

            strengthText.textContent = 'Not entered';

        } else if (score <= 2) {

            strengthText.textContent = 'Weak';
            strengthText.classList.add('weak');

        } else if (score <= 4) {

            strengthText.textContent = 'Medium';
            strengthText.classList.add('medium');

        } else {

            strengthText.textContent = 'Strong';
            strengthText.classList.add('strong');
        }
    });
}


// ==========================================
// RESTAURANT SEARCH
// ==========================================

const searchInput =
    document.querySelector('.search-box input');

const restaurantCards =
    document.querySelectorAll('.restaurant-card');

if (searchInput) {

    searchInput.addEventListener('input', function () {

        const searchTerm = this.value.toLowerCase().trim();

        restaurantCards.forEach(function (card) {

            const heading = card.querySelector('h3');
            const paragraph = card.querySelector('p');

            const restaurantName =
                heading ? heading.textContent.toLowerCase() : '';

            const restaurantDescription =
                paragraph ? paragraph.textContent.toLowerCase() : '';

            const matches =
                restaurantName.includes(searchTerm) ||
                restaurantDescription.includes(searchTerm);

            card.style.display = matches ? '' : 'none';
        });
    });
}


// ==========================================
// USER REGISTRATION
// ==========================================

if (registerForm) {

    registerForm.addEventListener('submit', async function (event) {

        event.preventDefault();

        clearAuthMessage();

        const username =
            document.getElementById('register-username').value.trim();

        const email =
            document.getElementById('register-email').value.trim();

        const password =
            document.getElementById('register-password').value;

        const confirmPassword =
            document.getElementById('confirm-register-password').value;

        const registerButton =
            document.getElementById('register-button');

        if (!username || !email || !password || !confirmPassword) {

            showAuthMessage(
                'Please complete all registration fields.',
                'error'
            );

            return;
        }

        if (password.length < 6) {

            showAuthMessage(
                'Your password must contain at least 6 characters.',
                'error'
            );

            return;
        }

        if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {

            showAuthMessage(
                'Your password must contain at least one uppercase and one lowercase letter.',
                'error'
            );

            return;
        }

        if (password !== confirmPassword) {

            showAuthMessage(
                'Your passwords do not match. Please try again.',
                'error'
            );

            return;
        }

        try {

            registerButton.disabled = true;
            registerButton.textContent = 'Creating Account...';

            const { data, error } =
                await supabaseClient.auth.signUp({

                    email: email,
                    password: password,

                    options: {

                        data: {
                            username: username
                        },

                        emailRedirectTo:
                            window.location.origin +
                            window.location.pathname
                    }
                });

            if (error) throw error;

            // CHECK WHETHER THIS EMAIL ALREADY HAS AN ACCOUNT.

            if (
                data.user &&
                Array.isArray(data.user.identities) &&
                data.user.identities.length === 0
            ) {

                showAuthMessage(
                    'An account with this email already exists. Please sign in instead.',
                    'error'
                );

                return;
            }

            if (!data.session) {

                showAuthMessage(
                    'Registration successful, ' + username +
                    '! Please check your email and verify your account before signing in.',
                    'success'
                );

                registerForm.reset();

                if (strengthText) {
                    strengthText.textContent = 'Not entered';
                    strengthText.className = '';
                }

            } else {

                showProtectedWebsite(data.user);
            }

        } catch (error) {

            console.error('Registration error:', error);

            showAuthMessage(error.message, 'error');

        } finally {

            registerButton.disabled = false;
            registerButton.textContent = 'Create Account';
        }
    });
}


// ==========================================
// USER SIGN IN
// ==========================================

if (loginForm) {

    loginForm.addEventListener('submit', async function (event) {

        event.preventDefault();

        clearAuthMessage();

        const email =
            document.getElementById('login-email').value.trim();

        const password =
            document.getElementById('login-password').value;

        const loginButton =
            document.getElementById('login-button');

        if (!email || !password) {

            showAuthMessage(
                'Please enter your email and password.',
                'error'
            );

            return;
        }

        try {

            loginButton.disabled = true;
            loginButton.textContent = 'Signing In...';

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({

                    email: email,
                    password: password
                });

            if (error) throw error;

            showProtectedWebsite(data.user);

        } catch (error) {

            console.error('Sign-in error:', error);

            showAuthMessage(
                'Sign in failed: ' + error.message,
                'error'
            );

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = 'Sign In';
        }
    });
}


// ==========================================
// FORGOT PASSWORD
// ==========================================

const forgotPasswordLink =
    document.getElementById('forgot-password');

if (forgotPasswordLink) {

    forgotPasswordLink.addEventListener('click', async function (event) {

        event.preventDefault();

        clearAuthMessage();

        const email =
            document.getElementById('login-email').value.trim();

        if (!email) {

            showAuthMessage(
                'Please enter your email address in the Sign In box first.',
                'error'
            );

            document.getElementById('login-email').focus();

            return;
        }

        try {

            const { error } =
                await supabaseClient.auth.resetPasswordForEmail(email, {

                    redirectTo:
                        window.location.origin +
                        window.location.pathname
                });

            if (error) throw error;

            showAuthMessage(
                'If an account exists with this email, password reset instructions will be sent. Please check your inbox.',
                'success'
            );

        } catch (error) {

            console.error('Password reset error:', error);

            showAuthMessage(error.message, 'error');
        }
    });
}


// ==========================================
// SUBMIT RESTAURANT VOTE
// ==========================================

if (surveyForm) {

    surveyForm.addEventListener('submit', async function (event) {

        event.preventDefault();

        const voteButton =
            document.getElementById('vote-button');

        const selectedRestaurants =
            document.querySelectorAll(
                'input[name="restaurants"]:checked'
            );

        const gender =
            document.querySelector('input[name="gender"]:checked');

        const age =
            document.querySelector('input[name="age"]:checked');

        const comments =
            document.getElementById('comments').value.trim();

        if (selectedRestaurants.length === 0) {

            alert('Please select at least one restaurant.');

            return;
        }

        try {

            voteButton.disabled = true;
            voteButton.textContent = 'Submitting Vote...';

            const { data: userData, error: userError } =
                await supabaseClient.auth.getUser();

            if (userError) throw userError;

            const user = userData.user;

            if (!user) {

                alert('Your session has expired. Please sign in again.');

                showAuthenticationScreen();

                return;
            }

            const username =
                user.user_metadata?.username || user.email;

            const response = {

                voter_id: user.id,

                username: username,

                restaurants: Array.from(selectedRestaurants).map(
                    function (item) {
                        return item.value;
                    }
                ),

                gender: gender ? gender.value : null,

                age_group: age ? age.value : null,

                comments: comments
            };

            const { error: voteError } = await supabaseClient
                .from('restaurant_votes')
                .insert(response);

            if (voteError) {

                if (voteError.code === '23505') {

                    alert(
                        'You have already submitted your vote. Thank you!'
                    );

                    return;
                }

                throw voteError;
            }

            alert(
                'Thank you, ' + username + '!\n\n' +
                'Your vote has been submitted successfully!'
            );

            surveyForm.reset();

        } catch (error) {

            console.error('Voting error:', error);

            alert(
                'Something went wrong while submitting your vote:\n\n' +
                error.message
            );

        } finally {

            voteButton.disabled = false;
            voteButton.textContent = 'Submit My Vote';
        }
    });
}


// ==========================================
// SIGN OUT
// ==========================================

if (signoutButton) {

    signoutButton.addEventListener('click', async function () {

        const confirmSignout = confirm(
            'Are you sure you want to sign out?'
        );

        if (!confirmSignout) return;

        try {

            signoutButton.disabled = true;

            const { error } =
                await supabaseClient.auth.signOut();

            if (error) throw error;

            showAuthenticationScreen();

        } catch (error) {

            console.error('Sign-out error:', error);

            alert('Unable to sign out: ' + error.message);

        } finally {

            signoutButton.disabled = false;
        }
    });
}


// ==========================================
// RESTORE EXISTING SESSION
// ==========================================

async function restoreSession() {

    try {

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        if (isPasswordRecoveryMode) {

            showPasswordRecoveryScreen();

            return;
        }

        if (data.session) {

            showProtectedWebsite(data.session.user);

        } else {

            showAuthenticationScreen();
        }

    } catch (error) {

        console.error('Session error:', error);

        showAuthenticationScreen();
    }
}


// ==========================================
// LISTEN FOR AUTHENTICATION CHANGES
// ==========================================

supabaseClient.auth.onAuthStateChange(
    function (event, session) {

        if (event === 'PASSWORD_RECOVERY') {

            showPasswordRecoveryScreen();

            return;
        }

        if (
            isPasswordRecoveryMode &&
            event === 'USER_UPDATED'
        ) {
            return;
        }

        if (
            event === 'SIGNED_IN' ||
            event === 'TOKEN_REFRESHED' ||
            event === 'INITIAL_SESSION' ||
            event === 'USER_UPDATED'
        ) {

            if (isPasswordRecoveryMode) {

                showPasswordRecoveryScreen();

            } else if (session) {

                showProtectedWebsite(session.user);

            } else {

                showAuthenticationScreen();
            }

        } else if (event === 'SIGNED_OUT') {

            showAuthenticationScreen();
        }
    }
);


// RESTORE SESSION WHEN PAGE LOADS

restoreSession();


// ==========================================
// WEBSITE READY
// ==========================================

console.log('Website authentication and voting system loaded!');
