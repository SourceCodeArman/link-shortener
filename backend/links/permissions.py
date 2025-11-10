from rest_framework import permissions


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object to edit it.
    """

    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write permissions are only allowed to the owner of the link
        return obj.user == request.user


class CanClaimLink(permissions.BasePermission):
    """
    Permission to claim an anonymous link.
    User must be authenticated and link must be unclaimed or match user's session_token.
    """

    def has_permission(self, request, view):
        # Must be authenticated to claim links
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        # Can claim if link has no user (unclaimed)
        if obj.user is None:
            return True
        
        # Can claim if user owns the link
        if obj.user == request.user:
            return True
        
        # Can claim if session_token matches (if provided in request)
        session_token = request.data.get('session_token') or request.query_params.get('session_token')
        if session_token and obj.session_token == session_token:
            return True
        
        return False

