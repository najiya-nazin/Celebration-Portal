from django.db import models
from accounts.models import User


class RecipientType(models.TextChoices):
    ALL = "ALL", "All Users"
    REGISTERED_USER = "REGISTERED_USER", "Registered Users"
    ADMIN = "ADMIN", "Administrators"


class Notification(models.Model):

    title = models.CharField(
        max_length=150,
        null=False,
        blank=False
    )

    message = models.TextField(
        null=False,
        blank=False
    )

    recipient = models.CharField(
        max_length=20,
        choices=RecipientType.choices,
        default=RecipientType.ALL,
        null=False,
        blank=False
    )

    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="notifications_created",
        null=False,
        blank=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        null=False,
        blank=True
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        null=False,
        blank=True
    )

    class Meta:
        db_table = "notifications"
        ordering = ["-created_at"]
        verbose_name = "Notification"
        verbose_name_plural = "Notifications"

    def __str__(self):
        return self.title


class NotificationRead(models.Model):

    notification = models.ForeignKey(
        Notification,
        on_delete=models.CASCADE,
        related_name="read_status",
        null=False,
        blank=False
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="notification_reads",
        null=False,
        blank=False
    )

    is_read = models.BooleanField(
        default=False,
        null=False,
        blank=False
    )

    read_at = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        null=False,
        blank=True
    )

    class Meta:
        db_table = "notification_reads"
        ordering = ["-created_at"]
        unique_together = ("notification", "user")
        verbose_name = "Notification Read"
        verbose_name_plural = "Notification Reads"

    def __str__(self):
        return f"{self.user.email} - {self.notification.title}"
    
