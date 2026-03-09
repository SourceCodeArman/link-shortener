import uuid

from django.contrib.auth.models import User
from django.db import models


class ShortLink(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    short_code = models.CharField(max_length=10, unique=True, db_index=True)
    original_url = models.URLField()
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="short_links",
    )
    session_token = models.CharField(
        max_length=255, null=True, blank=True, db_index=True
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    click_count = models.IntegerField(default=0)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["short_code"]),
            models.Index(fields=["session_token"]),
            models.Index(fields=["user", "created_at"]),
        ]

    def __str__(self):
        return f"{self.short_code} -> {self.original_url}"

    def get_short_url(self, request=None):
        """Generate the full short URL using the frontend base"""
        from django.conf import settings

        base_url = getattr(settings, "FRONTEND_URL", "http://localhost:3000").rstrip(
            "/"
        )
        return f"{base_url}/{self.short_code}"


class ClickAnalytics(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    short_link = models.ForeignKey(
        ShortLink, on_delete=models.CASCADE, related_name="clicks"
    )
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    referrer = models.URLField(null=True, blank=True)
    clicked_at = models.DateTimeField(auto_now_add=True)
    country = models.CharField(max_length=2, null=True, blank=True)

    class Meta:
        ordering = ["-clicked_at"]
        indexes = [
            models.Index(fields=["short_link", "clicked_at"]),
        ]
        verbose_name_plural = "Click Analytics"

    def __str__(self):
        return f"Click on {self.short_link.short_code} at {self.clicked_at}"
