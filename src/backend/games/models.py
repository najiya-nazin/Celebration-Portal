from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models


class GameParticipationType(models.TextChoices):
    INDIVIDUAL = "Individual", "Individual"
    TEAM = "Team", "Team"


class GameStatus(models.TextChoices):
    UPCOMING = "Upcoming", "Upcoming"
    ONGOING = "Ongoing", "Ongoing"
    COMPLETED = "Completed", "Completed"
    CANCELLED = "Cancelled", "Cancelled"


class Game(models.Model):

    title = models.CharField(max_length=200)

    description = models.TextField()

    participation_type = models.CharField(
        max_length=20,
        choices=GameParticipationType.choices,
        default=GameParticipationType.INDIVIDUAL
    )

    image = models.ImageField(
        upload_to="games/",
        blank=True,
        null=True
    )

    venue = models.CharField(max_length=200)

    game_date = models.DateField()

    start_time = models.TimeField()

    end_time = models.TimeField()

    max_participants = models.PositiveIntegerField(
        validators=[MinValueValidator(1)],
        help_text="For team games, this is the max number of teams."
    )

    team_size = models.PositiveIntegerField(
        validators=[MinValueValidator(1)],
        blank=True,
        null=True,
        help_text="Required only for team-based games — number of members per team."
    )

    rules = models.TextField(blank=True)

    eligibility = models.TextField(blank=True)

    prize_details = models.TextField(blank=True)

    registration_deadline = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=GameStatus.choices,
        default=GameStatus.UPCOMING
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "games"
        ordering = ["game_date", "start_time"]
        indexes = [
            models.Index(fields=["game_date"]),
            models.Index(fields=["status"]),
            models.Index(fields=["participation_type"]),
        ]
        verbose_name = "Game"
        verbose_name_plural = "Games"

    def clean(self):

        if self.end_time <= self.start_time:
            raise ValidationError({
                "end_time": "End time must be after start time."
            })

        if self.registration_deadline > self.game_date:
            raise ValidationError({
                "registration_deadline": "Registration deadline cannot be after the game date."
            })

        if (
            self.participation_type == GameParticipationType.TEAM
            and not self.team_size
        ):
            raise ValidationError({
                "team_size": "Team size is required for team-based games."
            })

        if (
            self.participation_type == GameParticipationType.INDIVIDUAL
            and self.team_size
        ):
            raise ValidationError({
                "team_size": "Team size should not be set for individual games."
            })

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class GameRegistration(models.Model):

    class RegistrationStatus(models.TextChoices):
        REGISTERED = "Registered", "Registered"
        CANCELLED = "Cancelled", "Cancelled"
        COMPLETED = "Completed", "Completed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="game_registrations"
    )

    game = models.ForeignKey(
        Game,
        on_delete=models.CASCADE,
        related_name="registrations"
    )

    registered_at = models.DateTimeField(
        auto_now_add=True
    )

    status = models.CharField(
        max_length=20,
        choices=RegistrationStatus.choices,
        default=RegistrationStatus.REGISTERED
    )

    remarks = models.TextField(
        blank=True
    )

    class Meta:
        db_table = "game_registrations"
        ordering = ["-registered_at"]

        constraints = [
            models.UniqueConstraint(
                fields=["user", "game"],
                name="unique_game_registration"
            )
        ]

        verbose_name = "Game Registration"
        verbose_name_plural = "Game Registrations"

    def __str__(self):
        return f"{self.user.email} - {self.game.title}"