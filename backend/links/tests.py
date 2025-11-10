from django.test import TestCase
from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from .models import ShortLink, ClickAnalytics
from .utils import generate_session_token, transfer_anonymous_links


class ShortLinkModelTest(TestCase):
    """Test the ShortLink model"""

    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='testpass123')
        self.session_token = generate_session_token()

    def test_create_short_link_with_user(self):
        """Test creating a short link with a user"""
        link = ShortLink.objects.create(
            short_code='test123',
            original_url='https://example.com',
            user=self.user
        )
        self.assertEqual(link.user, self.user)
        self.assertEqual(link.click_count, 0)
        self.assertTrue(link.is_active)

    def test_create_anonymous_short_link(self):
        """Test creating an anonymous short link with session token"""
        link = ShortLink.objects.create(
            short_code='anon123',
            original_url='https://example.com',
            session_token=self.session_token
        )
        self.assertIsNone(link.user)
        self.assertEqual(link.session_token, self.session_token)

    def test_get_short_url(self):
        """Test generating short URL"""
        link = ShortLink.objects.create(
            short_code='test123',
            original_url='https://example.com'
        )
        url = link.get_short_url()
        self.assertIn('test123', url)


class ClickAnalyticsModelTest(TestCase):
    """Test the ClickAnalytics model"""

    def setUp(self):
        self.link = ShortLink.objects.create(
            short_code='test123',
            original_url='https://example.com'
        )

    def test_create_click_analytics(self):
        """Test creating click analytics"""
        click = ClickAnalytics.objects.create(
            short_link=self.link,
            ip_address='192.168.1.1',
            user_agent='Mozilla/5.0',
            referrer='https://google.com'
        )
        self.assertEqual(click.short_link, self.link)
        self.assertEqual(self.link.click_count, 0)  # Click count is updated in view


class AnonymousLinkCreationTest(TestCase):
    """Test anonymous link creation"""

    def setUp(self):
        self.client = APIClient()
        self.url = reverse('shorten-link')

    def test_create_anonymous_link(self):
        """Test creating an anonymous link"""
        data = {
            'original_url': 'https://example.com'
        }
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('short_code', response.data)
        self.assertIn('short_url', response.data)

    def test_create_anonymous_link_with_session_token(self):
        """Test creating an anonymous link with session token"""
        session_token = generate_session_token()
        data = {
            'original_url': 'https://example.com',
            'session_token': session_token
        }
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Verify link was created with session token
        link = ShortLink.objects.get(short_code=response.data['short_code'])
        self.assertEqual(link.session_token, session_token)
        self.assertIsNone(link.user)

    def test_create_link_invalid_url(self):
        """Test creating a link with invalid URL"""
        data = {
            'original_url': 'not-a-valid-url'
        }
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class UserRegistrationTest(TestCase):
    """Test user registration with link transfer"""

    def setUp(self):
        self.client = APIClient()
        self.url = reverse('register')

    def test_user_registration(self):
        """Test user registration"""
        data = {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'testpass123',
            'password2': 'testpass123'
        }
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertIn('user', response.data)

    def test_user_registration_with_link_transfer(self):
        """Test user registration with automatic link transfer"""
        session_token = generate_session_token()
        
        # Create anonymous links
        link1 = ShortLink.objects.create(
            short_code='link1',
            original_url='https://example.com/1',
            session_token=session_token
        )
        link2 = ShortLink.objects.create(
            short_code='link2',
            original_url='https://example.com/2',
            session_token=session_token
        )
        
        # Register user with session token
        data = {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'testpass123',
            'password2': 'testpass123',
            'session_token': session_token
        }
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['links_transferred'], 2)
        
        # Verify links were transferred
        link1.refresh_from_db()
        link2.refresh_from_db()
        user = User.objects.get(username='newuser')
        self.assertEqual(link1.user, user)
        self.assertEqual(link2.user, user)
        self.assertIsNone(link1.session_token)
        self.assertIsNone(link2.session_token)


class UserLoginTest(TestCase):
    """Test user login with link transfer"""

    def setUp(self):
        self.client = APIClient()
        self.url = reverse('login')
        self.user = User.objects.create_user(username='testuser', password='testpass123')

    def test_user_login(self):
        """Test user login"""
        data = {
            'username': 'testuser',
            'password': 'testpass123'
        }
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_user_login_with_link_transfer(self):
        """Test user login with automatic link transfer"""
        session_token = generate_session_token()
        
        # Create anonymous links
        link = ShortLink.objects.create(
            short_code='link1',
            original_url='https://example.com/1',
            session_token=session_token
        )
        
        # Login with session token
        data = {
            'username': 'testuser',
            'password': 'testpass123',
            'session_token': session_token
        }
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['links_transferred'], 1)
        
        # Verify link was transferred
        link.refresh_from_db()
        self.assertEqual(link.user, self.user)
        self.assertIsNone(link.session_token)


class AuthenticatedLinkManagementTest(TestCase):
    """Test authenticated link management"""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testuser', password='testpass123')
        self.token = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token.access_token}')

    def test_create_authenticated_link(self):
        """Test creating a link while authenticated"""
        url = reverse('shortlink-list')
        data = {
            'original_url': 'https://example.com'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        link = ShortLink.objects.get(short_code=response.data['short_code'])
        self.assertEqual(link.user, self.user)

    def test_list_user_links(self):
        """Test listing user's links"""
        # Create links for user
        link1 = ShortLink.objects.create(
            short_code='link1',
            original_url='https://example.com/1',
            user=self.user
        )
        link2 = ShortLink.objects.create(
            short_code='link2',
            original_url='https://example.com/2',
            user=self.user
        )
        # Create link for another user
        other_user = User.objects.create_user(username='otheruser', password='testpass123')
        ShortLink.objects.create(
            short_code='link3',
            original_url='https://example.com/3',
            user=other_user
        )
        
        url = reverse('shortlink-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 2)

    def test_update_link(self):
        """Test updating a link"""
        link = ShortLink.objects.create(
            short_code='link1',
            original_url='https://example.com/1',
            user=self.user,
            is_active=True
        )
        
        url = reverse('shortlink-detail', args=[link.id])
        data = {
            'is_active': False
        }
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        link.refresh_from_db()
        self.assertFalse(link.is_active)

    def test_delete_link(self):
        """Test deleting a link"""
        link = ShortLink.objects.create(
            short_code='link1',
            original_url='https://example.com/1',
            user=self.user
        )
        
        url = reverse('shortlink-detail', args=[link.id])
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(ShortLink.objects.filter(id=link.id).exists())

    def test_cannot_modify_other_user_link(self):
        """Test that users cannot modify other users' links"""
        other_user = User.objects.create_user(username='otheruser', password='testpass123')
        link = ShortLink.objects.create(
            short_code='link1',
            original_url='https://example.com/1',
            user=other_user
        )
        
        url = reverse('shortlink-detail', args=[link.id])
        data = {
            'is_active': False
        }
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class ClickTrackingTest(TestCase):
    """Test click tracking"""

    def setUp(self):
        self.client = APIClient()
        self.link = ShortLink.objects.create(
            short_code='test123',
            original_url='https://example.com'
        )

    def test_redirect_tracks_click(self):
        """Test that redirecting tracks a click"""
        initial_count = self.link.click_count
        url = reverse('redirect', args=[self.link.short_code])
        
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_302_FOUND)
        
        self.link.refresh_from_db()
        self.assertEqual(self.link.click_count, initial_count + 1)
        
        # Verify click analytics was created
        clicks = ClickAnalytics.objects.filter(short_link=self.link)
        self.assertEqual(clicks.count(), 1)
        self.assertIsNotNone(clicks.first().clicked_at)

    def test_redirect_disabled_link(self):
        """Test that disabled links cannot be redirected"""
        self.link.is_active = False
        self.link.save()
        
        url = reverse('redirect', args=[self.link.short_code])
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_redirect_nonexistent_link(self):
        """Test redirecting a nonexistent link"""
        url = reverse('redirect', args=['nonexistent'])
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class LinkAnalyticsTest(TestCase):
    """Test link analytics"""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testuser', password='testpass123')
        self.token = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token.access_token}')
        self.link = ShortLink.objects.create(
            short_code='test123',
            original_url='https://example.com',
            user=self.user
        )
        # Create some click analytics
        ClickAnalytics.objects.create(
            short_link=self.link,
            ip_address='192.168.1.1',
            user_agent='Mozilla/5.0'
        )
        ClickAnalytics.objects.create(
            short_link=self.link,
            ip_address='192.168.1.2',
            user_agent='Chrome/91.0'
        )

    def test_get_link_analytics(self):
        """Test getting analytics for a link"""
        url = reverse('shortlink-analytics', args=[self.link.id])
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('total_clicks', response.data)
        self.assertIn('recent_clicks', response.data)
        self.assertIn('clicks_by_day', response.data)
        self.assertEqual(response.data['total_clicks'], 2)


class ClaimLinkTest(TestCase):
    """Test manual link claiming"""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testuser', password='testpass123')
        self.token = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token.access_token}')

    def test_claim_anonymous_link(self):
        """Test claiming an anonymous link"""
        link = ShortLink.objects.create(
            short_code='test123',
            original_url='https://example.com',
            session_token=generate_session_token()
        )
        
        url = reverse('claim-link')
        data = {
            'short_code': 'test123'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        
        link.refresh_from_db()
        self.assertEqual(link.user, self.user)
        self.assertIsNone(link.session_token)

    def test_cannot_claim_other_user_link(self):
        """Test that users cannot claim links owned by other users"""
        other_user = User.objects.create_user(username='otheruser', password='testpass123')
        link = ShortLink.objects.create(
            short_code='test123',
            original_url='https://example.com',
            user=other_user
        )
        
        url = reverse('claim-link')
        data = {
            'short_code': 'test123'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_claim_nonexistent_link(self):
        """Test claiming a nonexistent link"""
        url = reverse('claim-link')
        data = {
            'short_code': 'nonexistent'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class JWTAuthenticationTest(TestCase):
    """Test JWT authentication"""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testuser', password='testpass123')

    def test_token_refresh(self):
        """Test refreshing JWT token"""
        refresh = RefreshToken.for_user(self.user)
        url = reverse('token_refresh')
        data = {
            'refresh': str(refresh)
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)

    def test_authenticated_endpoint_without_token(self):
        """Test that authenticated endpoints require token"""
        url = reverse('shortlink-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_endpoint_with_token(self):
        """Test that authenticated endpoints work with token"""
        token = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token.access_token}')
        
        url = reverse('shortlink-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

