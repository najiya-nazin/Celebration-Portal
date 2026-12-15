from django.conf import settings
from django.db import models


class CertificateType(models.TextChoices):
    WINNER = "Winner", "Winner"
    RUNNER_UP = "Runner-up", "Runner-up"
    PARTICIPATION = "Participation", "Participation"


class Certificate(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="certificates"
    )

    game = models.ForeignKey(
        "games.Game",
        on_delete=models.CASCADE,
        related_name="certificates"
    )

    certificate_type = models.CharField(
        max_length=20,
        choices=CertificateType.choices
    )

    # Original PDF certificate
    certificate_file = models.FileField(
        upload_to="certificates/",
        blank=True,
        null=True
    )

    # First-page preview image
    certificate_preview = models.ImageField(
        upload_to="certificates/previews/",
        blank=True,
        null=True
    )

    issued_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="issued_certificates"
    )

    issued_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        db_table = "certificates"

        ordering = ["-issued_at"]

        unique_together = [
            "user",
            "game",
            "certificate_type"
        ]

        indexes = [
            models.Index(fields=["certificate_type"]),
            models.Index(fields=["issued_at"]),
        ]

        verbose_name = "Certificate"
        verbose_name_plural = "Certificates"

    def __str__(self):
        return (
            f"{self.user.email} - "
            f"{self.game.title} - "
            f"{self.certificate_type}"
        )
