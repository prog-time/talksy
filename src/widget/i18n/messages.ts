export const messages = {
  auth: {
    loginTitle: 'Login to comment',
    loginEmailTitle: 'Login with Email',
    back: 'Back',
    emailPlaceholder: 'Email',
    passwordPlaceholder: 'Password',
    loginButton: 'Login',
    loggingIn: 'Logging in...',
    connecting: 'Connecting...',
    or: 'or',
    continueWithGitHub: 'Continue with GitHub',
    continueWithTelegram: 'Continue with Telegram',
    continueWithVK: 'Continue with VKontakte',
    continueWithEmail: 'Continue with Email',
  },
  errors: {
    // Mapped by HTTP status code
    byStatus: {
      400: 'Invalid request. Please check your input.',
      401: 'Invalid email or password.',
      403: 'You do not have permission to perform this action.',
      404: 'Not found.',
      409: 'An account with this email already exists.',
      422: 'Please check your input.',
      429: 'Too many attempts. Please try again later.',
      500: 'Server error. Please try again.',
      503: 'Service unavailable. Please try again later.',
    } as Record<number, string>,
    default: 'Something went wrong. Please try again.',
    network: 'Connection error. Please check your internet connection.',
  },
} as const;
