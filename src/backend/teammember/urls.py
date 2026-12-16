from django.urls import path

from .views import TeamMemberListCreateAPIView, TeamMemberDetailAPIView

urlpatterns = [
    path('', TeamMemberListCreateAPIView.as_view(), name='team-member-list-create'),
    path('<int:pk>/', TeamMemberDetailAPIView.as_view(), name='team-member-detail'),
]

