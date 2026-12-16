from django.urls import path

from .views import (
    NotificationListCreateAPIView,
    NotificationDeleteAPIView,
    MarkNotificationReadAPIView,
    MarkAllNotificationsReadAPIView,
    UnreadNotificationCountAPIView,
)

urlpatterns = [

    # List & Create Notifications
    path(
        "",
        NotificationListCreateAPIView.as_view(),
        name="notification-list-create",
    ),

    # Delete Notification
    path(
        "<int:pk>/delete/",
        NotificationDeleteAPIView.as_view(),
        name="notification-delete",
    ),

    # Mark Notification as Read
    path(
        "<int:pk>/read/",
        MarkNotificationReadAPIView.as_view(),
        name="notification-read",
    ),

    # Mark All Notifications as Read
    path(
        "read-all/",
        MarkAllNotificationsReadAPIView.as_view(),
        name="notification-read-all",
    ),

    # Unread Count
    path(
        "unread-count/",
        UnreadNotificationCountAPIView.as_view(),
        name="notification-unread-count",
    ),

]