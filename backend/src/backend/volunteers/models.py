from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.utils import timezone

phone_validator = RegexValidator(
    regex=r'^[6-9]\d{9}$',
    message="Enter a valid 10-digit mobile number."
)


class VolunteerStatus(models.TextChoices):
    PENDING = "Pending", "Pending"
    APPROVED = "Approved", "Approved"
    REJECTED = "Rejected", "Rejected"


class VolunteerRole(models.TextChoices):
    REGISTRATION = "Registration Desk", "Registration Desk"
    COORDINATOR = "Event Coordinator", "Event Coordinator"
    STAGE = "Stage Management", "Stage Management"
    FOOD = "Food Distribution", "Food Distribution"
    DECORATION = "Decoration Team", "Decoration Team"
    PHOTOGRAPHY = "Photography", "Photography"
    HOSPITALITY = "Hospitality", "Hospitality"


class Availability(models.TextChoices):
    FULL_DAY = "Full Day", "Full Day"
    MORNING = "Morning", "Morning"
    AFTERNOON = "Afternoon", "Afternoon"
    EVENING = "Evening", "Evening"


class Volunteer(models.Model):

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="volunteer_application"
    )

    role = models.CharField(
        max_length=50,
        choices=VolunteerRole.choices
    )

    phone = models.CharField(
        max_length=10,
        validators=[phone_validator],
        help_text="Enter a valid 10-digit mobile number."
    )

    reason = models.TextField()

    availability = models.CharField(max_length=20, choices=Availability.choices)

    previous_experience = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=VolunteerStatus.choices,
        default=VolunteerStatus.PENDING,
        db_index=True
    )

    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="approved_volunteers"
    )

    approved_at = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Volunteer"
        verbose_name_plural = "Volunteers"

    def clean(self):
        super().clean()

        if not self.reason or len(self.reason.strip()) < 20:
            raise ValidationError({
                "reason": "Reason must contain at least 20 characters."
            })

        if (
                self.previous_experience and
                len(self.previous_experience.strip()) < 10
        ):
            raise ValidationError({
                "previous_experience": "Please provide more details about your experience."
            })

        if self.status == VolunteerStatus.APPROVED and not self.approved_by:
            raise ValidationError({
                "approved_by": "Approved volunteer must have an approver."
            })

        if self.status == VolunteerStatus.REJECTED and self.approved_by:
            raise ValidationError({
                "approved_by": "Rejected application should not have an approver."
            })

    def save(self, *args, **kwargs):

        self.full_clean()

        if self.status == VolunteerStatus.APPROVED:

            if self.approved_at is None:
                self.approved_at = timezone.now()

        else:
            self.approved_at = None
            self.approved_by = None

        super().save(*args, **kwargs)

    def __str__(self):
        name = self.user.full_name or self.user.email
        return f"{name} - {self.role}"
