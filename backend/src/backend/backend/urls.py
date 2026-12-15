"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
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
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include, re_path
from django.views.static import serve

urlpatterns = [
    path('admin/', admin.site.urls),
    path("api/dashboard/", include("dashboards.urls")),
    path("api/accounts/", include("accounts.urls")),
    path("api/announcements/", include("announcements.urls")),
    path("api/events/", include("events.urls")),
    path("api/volunteers/", include("volunteers.urls")),
    path("api/gallery/", include("gallery.urls")),
    path("api/sponsors/", include("sponsors.urls")),
    path("api/feedback/", include("feedback.urls")),
    path("api/contact/", include("contact.urls")),
    path("api/notifications/", include("notifications.urls")),
    path("api/reports/", include("reports.urls")),
    path("api/games/", include("games.urls")),
    path("api/teams/", include("team.urls")),
    path("api/team-members/", include("teammember.urls")),
    path("api/matches/", include("matches.urls")),
    path("api/scores/", include("score.urls")),
    path("api/certificates/", include("certificate.urls")),

]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
else:
    urlpatterns += [
        re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
    ]

