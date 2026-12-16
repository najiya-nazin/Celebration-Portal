from django.db import models
from accounts.models import User


class ContactCategory(models.TextChoices):
    GENERAL = "General", "General"
    EVENTS = "Events & Games", "Events & Games"
    REGISTRATION = "Registration", "Registration"
    SPONSORSHIP = "Sponsorship", "Sponsorship"
    TECHNICAL = "Technical", "Technical"
    OTHER = "Other", "Other"


class ContactStatus(models.TextChoices):
    PENDING = "Pending", "Pending"
    IN_PROGRESS = "In Progress", "In Progress"
    RESOLVED = "Resolved", "Resolved"


class ContactMessage(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="contact_messages",
    )

    name = models.CharField(max_length=150)

    email = models.EmailField()

    phone = models.CharField(max_length=20, blank=True, default="")

    category = models.CharField(
        max_length=30,
        choices=ContactCategory.choices,
        default=ContactCategory.GENERAL,
    )

    subject = models.CharField(max_length=200)

    message = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=ContactStatus.choices,
        default=ContactStatus.PENDING,
    )

    admin_reply = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "contact_messages"
        ordering = ["-created_at"]
        verbose_name = "Contact Message"
        verbose_name_plural = "Contact Messages"

    def __str__(self):
        return f"{self.name} - {self.subject}"
