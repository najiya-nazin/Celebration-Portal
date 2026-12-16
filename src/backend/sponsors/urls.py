from django.urls import path

from .views import (
    SponsorListCreateAPIView,
    SponsorDetailAPIView,
)

urlpatterns = [

    path(
        "",
        SponsorListCreateAPIView.as_view(),
        name="sponsor-list-create"
    ),

    path(
        "<int:pk>/",
        SponsorDetailAPIView.as_view(),
        name="sponsor-detail"
    ),

]