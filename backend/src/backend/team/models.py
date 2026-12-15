from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models

from games.models import Game, GameParticipationType


class Team(models.Model):

    game = models.ForeignKey(
        Game,
        on_delete=models.CASCADE,
        related_name="teams"
    )

    name = models.CharField(max_length=150)

    captain = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="captained_teams"
    )

    members = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name="teams",
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "teams"
        ordering = ["-created_at"]
        unique_together = ["game", "name"]
        verbose_name = "Team"
        verbose_name_plural = "Teams"

    def clean(self):

        if self.game_id and self.game.participation_type != GameParticipationType.TEAM:
            raise ValidationError({
                "game": "Teams can only be created for team-based games."
            })

    def save(self, *args, **kwargs):
        self.full_clean(exclude=["members"])
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.game.title})"