"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include, re_path
from links import views as links_views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('links.urls')),
    # Redirect view for short codes (must be last to catch all)
    # Match alphanumeric codes between 3-20 characters
    re_path(r'^(?P<short_code>[a-zA-Z0-9]{3,20})$', links_views.redirect_view, name='redirect'),
]
