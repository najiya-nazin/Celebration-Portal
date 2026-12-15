from django.urls import path

from .views import ScoreListCreateAPIView, ScoreDetailAPIView

urlpatterns = [
    path('', ScoreListCreateAPIView.as_view(), name='score-list-create'),
    path('<int:pk>/', ScoreDetailAPIView.as_view(), name='score-detail'),
]
