import random
from datetime import timedelta, datetime
from django.conf import settings
from django.contrib.auth import update_session_auth_hash
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework import status
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from team.serializers import SimpleUserSerializer
from .models import PasswordResetOTP, User
from .permissions import IsAdmin
from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    UserSerializer,
    UserUpdateSerializer,
    ChangePasswordSerializer, ForgotPasswordSerializer, ResetPasswordSerializer,
)


class RegisterAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Registration successful.",
                    "user": UserSerializer(user).data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


class LoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.validated_user

            refresh = RefreshToken.for_user(user)
            access = refresh.access_token

            payload = access.payload

            print("Issued at:", datetime.fromtimestamp(payload["iat"]))
            print("Expires :", datetime.fromtimestamp(payload["exp"]))

            return Response(
                {
                    "success": True,
                    "message": "Login successful.",
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                    "user": UserSerializer(user).data,
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


class ProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(
            request.user,
            context={"request": request}
        )

        return Response(
            {
                "success": True,
                "user": serializer.data,
            }
        )


class UpdateProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        return self.update_profile(request)

    def patch(self, request):
        return self.update_profile(request)

    def update_profile(self, request):

        serializer = UserUpdateSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={"request": request}
        )

        if serializer.is_valid():

            user = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Profile updated successfully.",
                    "user": UserSerializer(
                        user,
                        context={"request": request}
                    ).data,
                },
                status=status.HTTP_200_OK
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST
        )


class ChangePasswordAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        serializer = ChangePasswordSerializer(data=request.data)

        if serializer.is_valid():

            if not request.user.check_password(
                serializer.validated_data["old_password"]
            ):
                return Response(
                    {
                        "success": False,
                        "message": "Old password is incorrect.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            request.user.set_password(
                serializer.validated_data["new_password"]
            )

            request.user.save()

            update_session_auth_hash(request, request.user)

            return Response(
                {
                    "success": True,
                    "message": "Password changed successfully.",
                }
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


class ForgotPasswordAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)

        if serializer.is_valid():

            email = serializer.validated_data["email"]

            user = User.objects.get(email=email)

            # Delete previous OTPs
            PasswordResetOTP.objects.filter(user=user).delete()

            otp = str(random.randint(100000, 999999))

            PasswordResetOTP.objects.create(
                user=user,
                otp=otp,
                expires_at=timezone.now() + timedelta(minutes=10),
            )

            send_mail(
                subject="Password Reset OTP",
                message=(
                    f"Hello {user.first_name},\n\n"
                    f"Your password reset OTP is: {otp}\n\n"
                    "This OTP is valid for 10 minutes."
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )

            return Response(
                {
                    "success": True,
                    "message": "OTP sent successfully.",
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


class ResetPasswordAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):

        serializer = ResetPasswordSerializer(data=request.data)

        if serializer.is_valid():

            email = serializer.validated_data["email"]
            otp = serializer.validated_data["otp"]
            new_password = serializer.validated_data["new_password"]

            try:
                user = User.objects.get(email=email)

                otp_obj = PasswordResetOTP.objects.get(
                    user=user,
                    otp=otp,
                )

            except (User.DoesNotExist, PasswordResetOTP.DoesNotExist):
                return Response(
                    {
                        "success": False,
                        "message": "Invalid OTP.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if otp_obj.is_expired():
                otp_obj.delete()

                return Response(
                    {
                        "success": False,
                        "message": "OTP has expired.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            user.set_password(new_password)
            user.save()

            otp_obj.delete()

            return Response(
                {
                    "success": True,
                    "message": "Password reset successfully.",
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


class LogoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")

            token = RefreshToken(refresh_token)
            token.blacklist()

            return Response(
                {
                    "success": True,
                    "message": "Logged out successfully.",
                }
            )

        except Exception:
            return Response(
                {
                    "success": False,
                    "message": "Invalid refresh token.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )


class RegisteredUserListAPIView(ListAPIView):
    serializer_class = SimpleUserSerializer  # or reuse from teams
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        return User.objects.filter(role=User.Role.REGISTERED_USER).order_by("first_name")