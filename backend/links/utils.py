import random
import string
import uuid

from django.db import transaction

from .models import ShortLink

# Reserved paths that cannot be used as short codes
RESERVED_PATHS = [
    "admin",
    "api",
    "static",
    "media",
    "links",
    "auth",
    "login",
    "logout",
    "register",
    "dashboard",
]


def generate_session_token():
    """Generate a unique session token (UUID)"""
    return str(uuid.uuid4())


def generate_short_code(length=7):
    """Generate a random alphanumeric short code"""
    characters = string.ascii_letters + string.digits
    return "".join(random.choice(characters) for _ in range(length))


def get_unique_short_code(length=7, max_attempts=10):
    """Generate a unique short code that doesn't exist in the database"""
    for _ in range(max_attempts):
        code = generate_short_code(length)
        # Check if code is reserved
        if code.lower() in RESERVED_PATHS:
            continue
        # Check if code already exists
        if not ShortLink.objects.filter(short_code=code).exists():
            return code
    # If we couldn't generate a unique code, try with longer length
    return generate_short_code(length + 1)


def validate_short_code(code):
    """Validate that a short code is not reserved"""
    if not code:
        return False, "Short code cannot be empty"
    if len(code) < 3:
        return False, "Short code must be at least 3 characters"
    if len(code) > 20:
        return False, "Short code must be no more than 20 characters"
    if code.lower() in RESERVED_PATHS:
        return False, f"Short code '{code}' is reserved"
    # Check for invalid characters
    if not all(c.isalnum() for c in code):
        return False, "Short code can only contain letters and numbers"
    return True, None


def validate_url(url):
    """Validate that a URL is properly formatted"""
    if not url:
        return False, "URL cannot be empty"
    if not (url.startswith("http://") or url.startswith("https://")):
        return False, "URL must start with http:// or https://"
    return True, None


@transaction.atomic
def transfer_anonymous_links(user, session_token):
    """
    Transfer anonymous links with matching session_token to user account.
    Returns the count of transferred links.
    """
    if not session_token:
        return 0

    links = ShortLink.objects.filter(session_token=session_token, user__isnull=True)
    count = links.update(user=user, session_token=None)
    return count
