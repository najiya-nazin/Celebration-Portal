from django.urls import path
from .views import (
    GameListCreateAPIView,
    GameDetailAPIView,
    GameRegistrationAPIView,
    MyGameRegistrationsAPIView,
    CancelGameRegistrationAPIView,
)

urlpatterns = [

    path(
        "",
        GameListCreateAPIView.as_view(),
        name="game-list-create"
    ),

    path(
        "my-registrations/",
        MyGameRegistrationsAPIView.as_view(),
        name="my-game-registrations"
    ),

    path(
        "<int:pk>/",
        GameDetailAPIView.as_view(),
        name="game-detail"
    ),

    path(
        "<int:game_id>/register/",
        GameRegistrationAPIView.as_view(),
        name="game-register"
    ),

    path(
        "<int:game_id>/cancel/",
        CancelGameRegistrationAPIView.as_view(),
        name="game-cancel"
    ),

]