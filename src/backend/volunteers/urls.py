from django.urls import path

from .views import (
    ApplyVolunteerAPIView,
    VolunteerApplicationAPIView,
    VolunteerListAPIView,
)

urlpatterns = [

    path(
        "apply/",
        ApplyVolunteerAPIView.as_view(),
        name="volunteer-apply",
    ),

    path(
        "my-application/",
        VolunteerApplicationAPIView.as_view(),
        name="my-volunteer-application",
    ),

    path(
        "",
        VolunteerListAPIView.as_view(),
        name="volunteer-list",
    ),

    path(
        "<int:pk>/",
        VolunteerApplicationAPIView.as_view(),
        name="volunteer-update",
    ),

]