from django.conf import settings
from django.db import models

from matches.models import Match


class Score(models.Model):

    match = models.OneToOneField(
        Match,
        on_delete=models.CASCADE,
        related_name='score'
    )

    # Team-based result
    team_a_score = models.PositiveIntegerField(null=True, blank=True)
    team_b_score = models.PositiveIntegerField(null=True, blank=True)

    # Individual-game result
    player = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='individual_scores'
    )
    player_score = models.PositiveIntegerField(null=True, blank=True)

    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='recorded_scores'
    )

    recorded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-recorded_at']
        verbose_name = 'Score'
        verbose_name_plural = 'Scores'

    def __str__(self):
        if self.match.team_a and self.match.team_b:
            return (
                f"{self.match.team_a.name} {self.team_a_score} - "
                f"{self.team_b_score} {self.match.team_b.name}"
            )
        return f"{self.match.game.title} — {self.player}: {self.player_score}"
