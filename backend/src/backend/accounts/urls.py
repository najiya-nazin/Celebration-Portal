from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterAPIView,
    LoginAPIView,
    ProfileAPIView,
    UpdateProfileAPIView,
    ChangePasswordAPIView,
    LogoutAPIView, ForgotPasswordAPIView, ResetPasswordAPIView, RegisteredUserListAPIView,
)

urlpatterns = [
    path("register/", RegisterAPIView.as_view(), name="register"),
    path("login/", LoginAPIView.as_view(), name="login"),
    path("refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    path("users/", RegisteredUserListAPIView.as_view(), name="registered-users"),

    path("profile/", ProfileAPIView.as_view(), name="profile"),
    path("profile/update/", UpdateProfileAPIView.as_view(), name="update-profile"),
    path("change-password/", ChangePasswordAPIView.as_view(), name="change-password"),
    path("forgot-password/", ForgotPasswordAPIView.as_view(), name="forgot-password"),
    path("reset-password/", ResetPasswordAPIView.as_view(), name="reset-password"),
    path("logout/", LogoutAPIView.as_view(), name="logout"),
]
