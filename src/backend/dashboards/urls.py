from django.urls import path
from .views import DashboardAPIView, UserDashboardAPIView

urlpatterns = [
    path("", DashboardAPIView.as_view(), name="dashboard"),
    path("user-dashboard/", UserDashboardAPIView.as_view(), name="user-dashboard"),
]