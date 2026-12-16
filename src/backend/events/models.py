from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models


from accounts.models import User


class EventStatus(models.TextChoices):

    UPCOMING = "Upcoming", "Upcoming"
    ONGOING = "Ongoing", "Ongoing"
    COMPLETED = "Completed", "Completed"
    CANCELLED = "Cancelled", "Cancelled"


class EventCategory(models.TextChoices):
    CULTURAL = "Cultural", "Cultural"
    SPORTS = "Sports", "Sports"
    GAMES = "Games", "Games"
    COMPETITION = "Competition", "Competition"
    WORKSHOP = "Workshop", "Workshop"
    FOOD = "Food", "Food"
    OTHER = "Other", "Other"


class Event(models.Model):

    title = models.CharField(max_length=200)

    category = models.CharField(
        max_length=30,
        choices=EventCategory.choices,
        default=EventCategory.CULTURAL
    )

    description = models.TextField()

    image = models.ImageField(
        upload_to="events/",
        blank=True,
        null=True
    )

    venue = models.CharField(max_length=200)

    event_date = models.DateField()

    start_time = models.TimeField()

    end_time = models.TimeField()

    max_participants = models.PositiveIntegerField(
        validators=[MinValueValidator(1)]
    )

    registration_deadline = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=EventStatus.choices,
        default=EventStatus.UPCOMING
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "events"
        ordering = ["event_date", "start_time"]
        indexes = [
            models.Index(fields=["event_date"]),
            models.Index(fields=["status"]),
            models.Index(fields=["category"]),
        ]
        verbose_name = "Event"
        verbose_name_plural = "Events"

    def clean(self):
        if self.end_time <= self.start_time:
            raise ValidationError({
                "end_time": "End time must be after start time."
            })

        if self.registration_deadline > self.event_date:
            raise ValidationError({
                "registration_deadline": "Registration deadline cannot be after the event date."
            })

    def __str__(self):
        return self.title


class Registration(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="event_registrations"
    )

    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="registrations"
    )

    registered_at = models.DateTimeField(
        auto_now_add=True
    )

    attended = models.BooleanField(
        default=False
    )

    remarks = models.TextField(
        blank=True
    )

    class Meta:
        db_table = "event_registrations"
        ordering = ["-registered_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "event"],
                name="unique_event_registration"
            )
        ]
        verbose_name = "Registration"
        verbose_name_plural = "Registrations"

    def __str__(self):
        return f"{self.user.email} - {self.event.title}"
