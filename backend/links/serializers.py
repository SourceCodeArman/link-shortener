from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import ShortLink, ClickAnalytics
from .utils import validate_url, validate_short_code, get_unique_short_code


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'date_joined']
        read_only_fields = ['id', 'date_joined']


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True, label='Confirm Password')
    session_token = serializers.CharField(write_only=True, required=False, allow_blank=True)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2', 'session_token']
        extra_kwargs = {
            'username': {'required': True},
        }

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        # Don't pop session_token here - let the view handle it
        password = validated_data.pop('password')
        # Remove session_token from validated_data so it doesn't get passed to create_user
        validated_data.pop('session_token', None)
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserLoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)
    session_token = serializers.CharField(required=False, allow_blank=True)


class ShortLinkSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    short_url = serializers.SerializerMethodField()

    class Meta:
        model = ShortLink
        fields = [
            'id', 'short_code', 'original_url', 'user', 'is_active',
            'created_at', 'updated_at', 'expires_at', 'click_count', 'short_url'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'click_count']

    def get_short_url(self, obj):
        request = self.context.get('request')
        return obj.get_short_url(request)


class ShortLinkCreateSerializer(serializers.ModelSerializer):
    session_token = serializers.CharField(required=False, allow_blank=True, write_only=True)
    short_code = serializers.CharField(required=False, allow_blank=True, max_length=20)
    short_url = serializers.SerializerMethodField()

    class Meta:
        model = ShortLink
        fields = [
            'original_url', 'short_code', 'session_token', 'expires_at',
            'is_active', 'short_url', 'id', 'created_at', 'click_count'
        ]
        read_only_fields = ['id', 'created_at', 'click_count']

    def validate_original_url(self, value):
        is_valid, error_msg = validate_url(value)
        if not is_valid:
            raise serializers.ValidationError(error_msg)
        return value

    def validate_short_code(self, value):
        if value:
            is_valid, error_msg = validate_short_code(value)
            if not is_valid:
                raise serializers.ValidationError(error_msg)
            # Check if code already exists
            if ShortLink.objects.filter(short_code=value).exists():
                raise serializers.ValidationError(f"Short code '{value}' is already taken")
        return value

    def create(self, validated_data):
        session_token = validated_data.pop('session_token', None)
        custom_short_code = validated_data.pop('short_code', None)
        
        # Get user from context (if authenticated)
        user = self.context.get('request').user if self.context.get('request') else None
        if user and user.is_authenticated:
            validated_data['user'] = user
        elif session_token:
            validated_data['session_token'] = session_token

        # Generate short code if not provided
        if not custom_short_code:
            short_code = get_unique_short_code()
        else:
            short_code = custom_short_code

        validated_data['short_code'] = short_code
        return super().create(validated_data)

    def get_short_url(self, obj):
        request = self.context.get('request')
        return obj.get_short_url(request)


class ShortLinkUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShortLink
        fields = ['original_url', 'is_active', 'expires_at']
        
    def validate_original_url(self, value):
        from .utils import validate_url
        is_valid, error_msg = validate_url(value)
        if not is_valid:
            raise serializers.ValidationError(error_msg)
        return value
        
    def validate(self, attrs):
        # Allow updating original_url, is_active, and expires_at
        return attrs


class ClickAnalyticsSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClickAnalytics
        fields = ['id', 'short_link', 'ip_address', 'user_agent', 'referrer', 'clicked_at', 'country']
        read_only_fields = ['id', 'clicked_at']


class ClaimLinkSerializer(serializers.Serializer):
    short_code = serializers.CharField(required=True, max_length=20)

    def validate_short_code(self, value):
        if not value:
            raise serializers.ValidationError("Short code is required")
        return value

