from django.urls import path
from .views import TeamListCreateAPIView, TeamDetailAPIView

urlpatterns = [
    path("", TeamListCreateAPIView.as_view(), name="team-list-create"),
    path("<int:pk>/", TeamDetailAPIView.as_view(), name="team-detail"),
]