from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import Notification, NotificationRead
from .serializers import (
    NotificationSerializer,
    NotificationReadSerializer,
)

from accounts.models import User
from accounts.permissions import IsAdmin


class NotificationListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role == User.Role.ADMIN:

            notifications = Notification.objects.select_related(
                "created_by"
            ).all()

        else:

            notifications = Notification.objects.filter(
                recipient__in=[
                    "ALL",
                    "REGISTERED_USER"
                ]
            ).select_related(
                "created_by"
            )

        read_ids = set(
            NotificationRead.objects.filter(
                user=request.user,
                is_read=True,
                notification__in=notifications,
            ).values_list("notification_id", flat=True)
        )

        serializer = NotificationSerializer(
            notifications,
            many=True,
            context={"request": request, "read_ids": read_ids},
        )

        return Response(
            {
                "success": True,
                "message": "Notifications retrieved successfully.",
                "count": notifications.count(),
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):

        if request.user.role != User.Role.ADMIN:

            return Response(
                {
                    "success": False,
                    "message": "Only administrators can create notifications."
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = NotificationSerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save(
                created_by=request.user
            )

            return Response(
                {
                    "success": True,
                    "message": "Notification created successfully.",
                    "data": serializer.data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

class NotificationDeleteAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):

        if request.user.role != User.Role.ADMIN:

            return Response(
                {
                    "success": False,
                    "message": "Only administrators can delete notifications."
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        try:

            notification = Notification.objects.get(
                pk=pk
            )

        except Notification.DoesNotExist:

            return Response(
                {
                    "success": False,
                    "message": "Notification not found."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        notification.delete()

        return Response(
            {
                "success": True,
                "message": "Notification deleted successfully."
            },
            status=status.HTTP_200_OK,
        )

class MarkNotificationReadAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        try:

            notification = Notification.objects.get(
                pk=pk
            )

        except Notification.DoesNotExist:

            return Response(
                {
                    "success": False,
                    "message": "Notification not found."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        read, created = NotificationRead.objects.get_or_create(
            notification=notification,
            user=request.user
        )

        if not read.is_read:

            read.is_read = True
            read.read_at = timezone.now()
            read.save()

        serializer = NotificationReadSerializer(read)

        return Response(
            {
                "success": True,
                "message": "Notification marked as read.",
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

class UnreadNotificationCountAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        notifications = Notification.objects.filter(
            recipient__in=[
                "ALL",
                request.user.role
            ]
        )

        unread = 0

        for notification in notifications:

            if not NotificationRead.objects.filter(
                notification=notification,
                user=request.user,
                is_read=True
            ).exists():

                unread += 1

        return Response(
            {
                "success": True,
                "count": unread,
            },
            status=status.HTTP_200_OK,
        )


class MarkAllNotificationsReadAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        if request.user.role == User.Role.ADMIN:
            notifications = Notification.objects.all()
        else:
            notifications = Notification.objects.filter(
                recipient__in=["ALL", "REGISTERED_USER"]
            )

        now = timezone.now()
        marked_count = 0

        for notification in notifications:
            read, _ = NotificationRead.objects.get_or_create(
                notification=notification,
                user=request.user,
            )
            if not read.is_read:
                read.is_read = True
                read.read_at = now
                read.save()
                marked_count += 1

        return Response(
            {
                "success": True,
                "message": "All notifications marked as read.",
                "marked_count": marked_count,
            },
            status=status.HTTP_200_OK,
        )

