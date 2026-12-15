from django.db import models

from games.models import Game
from team.models import Team


class MatchStatus(models.TextChoices):
    SCHEDULED = "SCHEDULED", "Scheduled"
    LIVE = "LIVE", "Live"
    COMPLETED = "COMPLETED", "Completed"


class Match(models.Model):
    """
    A scheduled fixture for a game. team_a / team_b are only used for
    team-based games — left null for individual games.
    """

    game = models.ForeignKey(
        Game,
        on_delete=models.CASCADE,
        related_name='matches'
    )

    team_a = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name='matches_as_team_a',
        null=True,
        blank=True
    )

    team_b = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name='matches_as_team_b',
        null=True,
        blank=True
    )

    scheduled_date = models.DateField()
    scheduled_time = models.TimeField()
    venue = models.CharField(max_length=255)

    status = models.CharField(
        max_length=20,
        choices=MatchStatus.choices,
        default=MatchStatus.SCHEDULED
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['scheduled_date', 'scheduled_time']
        verbose_name = 'Match'
        verbose_name_plural = 'Matches'

    def __str__(self):
        if self.team_a and self.team_b:
            return f"{self.team_a.name} vs {self.team_b.name} — {self.game.title}"
        return f"{self.game.title} match — {self.scheduled_date}"
    