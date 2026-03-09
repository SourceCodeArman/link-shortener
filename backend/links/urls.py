from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

router = DefaultRouter()
router.register(r"links", views.ShortLinkViewSet, basename="shortlink")

urlpatterns = [
    # Public endpoints
    path("links/shorten/", views.shorten_link_view, name="shorten-link"),
    path("links/claim/", views.claim_link_view, name="claim-link"),
    path(
        "links/resolve/<str:short_code>/",
        views.resolve_short_code,
        name="resolve-short-link",
    ),
    # Authentication endpoints
    path("auth/register/", views.register_view, name="register"),
    path("auth/login/", views.login_view, name="login"),
    path("auth/user/", views.user_view, name="user"),
    # JWT token endpoints
    path("auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    # ViewSet routes
    path("", include(router.urls)),
]
