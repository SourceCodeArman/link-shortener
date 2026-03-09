from django.contrib.auth.models import User
from django.db.models import Count
from django.shortcuts import redirect
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import ClickAnalytics, ShortLink
from .permissions import IsOwnerOrReadOnly
from .serializers import (
    ClaimLinkSerializer,
    ClickAnalyticsSerializer,
    ShortLinkCreateSerializer,
    ShortLinkSerializer,
    ShortLinkUpdateSerializer,
    UserLoginSerializer,
    UserRegistrationSerializer,
    UserSerializer,
)
from .utils import transfer_anonymous_links


def get_client_ip(request):
    """
    Get client IP address from request.
    Handles X-Forwarded-For header (for proxies/load balancers) and REMOTE_ADDR.

    Note: In local development, this will return 127.0.0.1 when accessing from localhost.
    In production with a reverse proxy (nginx, etc.), the real client IP will be in X-Forwarded-For.
    """
    # Check for X-Forwarded-For header (used by proxies, load balancers, etc.)
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        # X-Forwarded-For can contain multiple IPs: "client, proxy1, proxy2"
        # The first IP is the original client IP
        ip = x_forwarded_for.split(",")[0].strip()
        if ip:
            return ip

    # Check for X-Real-IP header (alternative header used by some proxies)
    x_real_ip = request.META.get("HTTP_X_REAL_IP")
    if x_real_ip:
        return x_real_ip.strip()

    # Fall back to REMOTE_ADDR (direct connection IP)
    # In local development, this will be 127.0.0.1
    # In production behind a proxy, this might be the proxy's IP
    remote_addr = request.META.get("REMOTE_ADDR")
    if remote_addr:
        return remote_addr

    # Last resort: return None if no IP can be determined
    return None


@api_view(["POST"])
@permission_classes([AllowAny])
def shorten_link_view(request):
    """
    Create a shortened link (anonymous or authenticated).
    """
    serializer = ShortLinkCreateSerializer(
        data=request.data, context={"request": request}
    )
    if serializer.is_valid():
        link = serializer.save()
        response_serializer = ShortLinkSerializer(link, context={"request": request})
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
@permission_classes([AllowAny])
def redirect_view(request, short_code):
    """
    Redirect to the original URL and track the click.
    """
    # Validate short code format and reject reserved paths
    from .utils import RESERVED_PATHS

    if short_code.lower() in RESERVED_PATHS:
        return Response(
            {"error": "Invalid short code"}, status=status.HTTP_404_NOT_FOUND
        )

    # Basic format validation
    if not all(c.isalnum() for c in short_code):
        return Response(
            {"error": "Invalid short code"}, status=status.HTTP_404_NOT_FOUND
        )

    try:
        link = ShortLink.objects.get(short_code=short_code)
    except ShortLink.DoesNotExist:
        return Response(
            {"error": "Short link not found"}, status=status.HTTP_404_NOT_FOUND
        )

    # Check if link is active
    if not link.is_active:
        return Response(
            {"error": "This link has been disabled"}, status=status.HTTP_403_FORBIDDEN
        )

    # Check if link has expired
    if link.expires_at and link.expires_at < timezone.now():
        return Response({"error": "This link has expired"}, status=status.HTTP_410_GONE)

    # Track the click
    ip_address = get_client_ip(request)
    user_agent = request.META.get("HTTP_USER_AGENT", "")
    referrer = request.META.get("HTTP_REFERER", "")

    ClickAnalytics.objects.create(
        short_link=link, ip_address=ip_address, user_agent=user_agent, referrer=referrer
    )

    # Increment click count
    link.click_count += 1
    link.save(update_fields=["click_count"])

    # Redirect to original URL
    return redirect(link.original_url)


@api_view(["GET"])
@permission_classes([AllowAny])
def resolve_short_code(request, short_code):
    """
    Resolve a short code, track the click, and return the original URL.
    Used by the frontend redirect handler.
    """
    try:
        link = ShortLink.objects.get(short_code=short_code)
    except ShortLink.DoesNotExist:
        return Response(
            {"error": "Short link not found"}, status=status.HTTP_404_NOT_FOUND
        )

    # Check if link is active
    if not link.is_active:
        return Response(
            {"error": "This link has been disabled"}, status=status.HTTP_403_FORBIDDEN
        )

    # Check if link has expired
    if link.expires_at and link.expires_at < timezone.now():
        return Response({"error": "This link has expired"}, status=status.HTTP_410_GONE)

    # Track the click
    ip_address = get_client_ip(request)
    user_agent = request.META.get("HTTP_USER_AGENT", "")
    referrer = request.META.get("HTTP_REFERER", "")

    ClickAnalytics.objects.create(
        short_link=link, ip_address=ip_address, user_agent=user_agent, referrer=referrer
    )

    # Increment click count
    link.click_count += 1
    link.save(update_fields=["click_count"])

    return Response(
        {
            "id": link.id,
            "short_code": link.short_code,
            "original_url": link.original_url,
        }
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def register_view(request):
    """
    User registration with automatic link transfer.
    """
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()

        # Get session_token from request (before serializer processes it)
        session_token = request.data.get("session_token")

        # Transfer anonymous links if session_token provided
        links_transferred = 0
        if session_token:
            links_transferred = transfer_anonymous_links(user, session_token)

        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        access_token = str(refresh.access_token)

        user_serializer = UserSerializer(user)

        return Response(
            {
                "access": access_token,
                "refresh": str(refresh),
                "user": user_serializer.data,
                "links_transferred": links_transferred,
            },
            status=status.HTTP_201_CREATED,
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    """
    User login with automatic link transfer.
    """
    serializer = UserLoginSerializer(data=request.data)
    if serializer.is_valid():
        username = serializer.validated_data["username"]
        password = serializer.validated_data["password"]
        session_token = serializer.validated_data.get("session_token")

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response(
                {"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.check_password(password):
            return Response(
                {"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED
            )

        # Transfer anonymous links if session_token provided
        links_transferred = 0
        if session_token:
            links_transferred = transfer_anonymous_links(user, session_token)

        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        access_token = str(refresh.access_token)

        return Response(
            {
                "access": access_token,
                "refresh": str(refresh),
                "links_transferred": links_transferred,
            },
            status=status.HTTP_200_OK,
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def user_view(request):
    """
    Get current user info.
    """
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


class ShortLinkViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing short links.
    """

    queryset = ShortLink.objects.all()
    serializer_class = ShortLinkSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]

    def get_queryset(self):
        """
        Filter links to only show user's own links.
        """
        if self.request.user.is_authenticated:
            return ShortLink.objects.filter(user=self.request.user)
        return ShortLink.objects.none()

    def get_serializer_class(self):
        if self.action == "create":
            return ShortLinkCreateSerializer
        elif self.action in ["update", "partial_update"]:
            return ShortLinkUpdateSerializer
        return ShortLinkSerializer

    def perform_create(self, serializer):
        """
        Set the user to the current user when creating a link.
        """
        serializer.save(user=self.request.user)

    def update(self, request, *args, **kwargs):
        """
        Update a link and return the full serialized object.
        """
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        # Use UpdateSerializer for validation
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        # Save the update
        serializer.save()

        # Return full serialized object using ShortLinkSerializer
        response_serializer = ShortLinkSerializer(
            instance, context={"request": request}
        )
        return Response(response_serializer.data)

    def partial_update(self, request, *args, **kwargs):
        """
        Partially update a link and return the full serialized object.
        """
        kwargs["partial"] = True
        return self.update(request, *args, **kwargs)

    @action(detail=True, methods=["get"])
    def analytics(self, request, pk=None):
        """
        Get analytics for a specific link.
        """
        link = self.get_object()
        clicks = ClickAnalytics.objects.filter(short_link=link).order_by("-clicked_at")

        # Get recent clicks (last 100)
        recent_clicks = clicks[:100]
        recent_clicks_serializer = ClickAnalyticsSerializer(recent_clicks, many=True)

        # Calculate clicks over time (group by day) - return as array
        clicks_by_day = (
            clicks.extra({"day": "date(clicked_at)"})
            .values("day")
            .annotate(count=Count("id"))
            .order_by("day")
        )

        return Response(
            {
                "link_id": str(link.id),
                "short_code": link.short_code,
                "total_clicks": link.click_count,
                "recent_clicks": recent_clicks_serializer.data,
                "clicks_by_day": list(clicks_by_day),
            }
        )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def claim_link_view(request):
    """
    Manually claim an anonymous link by short code.
    """

    serializer = ClaimLinkSerializer(data=request.data)
    if serializer.is_valid():
        short_code = serializer.validated_data["short_code"]

        try:
            link = ShortLink.objects.get(short_code=short_code)
        except ShortLink.DoesNotExist:
            return Response(
                {"error": "Link not found"}, status=status.HTTP_404_NOT_FOUND
            )

        # Check if link is already claimed by another user
        if link.user and link.user != request.user:
            return Response(
                {"error": "This link is already claimed by another user"},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Check if link matches session_token (if provided) or is unclaimed
        session_token = request.data.get("session_token")
        if link.user is None:
            # Allow claiming unclaimed links
            pass
        elif link.user == request.user:
            # Already owned by user
            pass
        elif session_token and link.session_token == session_token:
            # Matches session token
            pass
        else:
            return Response(
                {"error": "You do not have permission to claim this link"},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Transfer the link to the user
        link.user = request.user
        link.session_token = None
        link.save()

        response_serializer = ShortLinkSerializer(link, context={"request": request})
        return Response(
            {"success": True, "link": response_serializer.data},
            status=status.HTTP_200_OK,
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
