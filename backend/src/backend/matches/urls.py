from django.urls import path

from .views import MatchListCreateAPIView, MatchDetailAPIView

urlpatterns = [
    path('', MatchListCreateAPIView.as_view(), name='match-list-create'),
    path('<int:pk>/', MatchDetailAPIView.as_view(), name='match-detail'),
]
