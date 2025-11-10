from django.contrib import admin
from .models import ShortLink, ClickAnalytics


@admin.register(ShortLink)
class ShortLinkAdmin(admin.ModelAdmin):
    list_display = ['short_code', 'original_url', 'user', 'is_active', 'click_count', 'created_at']
    list_filter = ['is_active', 'created_at', 'user']
    search_fields = ['short_code', 'original_url', 'user__username', 'user__email']
    readonly_fields = ['id', 'created_at', 'updated_at', 'click_count']
    fieldsets = (
        ('Link Information', {
            'fields': ('id', 'short_code', 'original_url', 'user', 'session_token')
        }),
        ('Status', {
            'fields': ('is_active', 'expires_at')
        }),
        ('Statistics', {
            'fields': ('click_count', 'created_at', 'updated_at')
        }),
    )

    def get_readonly_fields(self, request, obj=None):
        if obj:  # Editing an existing object
            return self.readonly_fields + ('short_code',)
        return self.readonly_fields


@admin.register(ClickAnalytics)
class ClickAnalyticsAdmin(admin.ModelAdmin):
    list_display = ['short_link', 'ip_address', 'clicked_at', 'country']
    list_filter = ['clicked_at', 'country', 'short_link']
    search_fields = ['short_link__short_code', 'ip_address', 'user_agent']
    readonly_fields = ['id', 'clicked_at']
    date_hierarchy = 'clicked_at'

    fieldsets = (
        ('Click Information', {
            'fields': ('id', 'short_link', 'clicked_at')
        }),
        ('Client Information', {
            'fields': ('ip_address', 'user_agent', 'referrer', 'country')
        }),
    )

