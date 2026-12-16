from django.db import models


class SponsorLevel(models.TextChoices):
    TITLE = "Title", "Title Sponsor"
    GOLD = "Gold", "Gold Sponsor"
    SILVER = "Silver", "Silver Sponsor"
    BRONZE = "Bronze", "Bronze Sponsor"
    PARTNER = "Partner", "Partner"


class Sponsor(models.Model):

    name = models.CharField(
        max_length=150,
        unique=True
    )

    logo = models.ImageField(upload_to="sponsors/logos/")

    promo_media = models.FileField(
        upload_to="sponsors/media/",
        blank=True,
        null=True,
        help_text="Upload an image or promotional video."
    )

    level = models.CharField(
        max_length=20,
        choices=SponsorLevel.choices,
        default=SponsorLevel.PARTNER
    )

    website = models.URLField(
        blank=True,
        null=True
    )

    description = models.TextField(
        blank=True
    )

    display_order = models.PositiveIntegerField(
        default=0
    )

    is_active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        db_table = "sponsors"
        ordering = ["display_order", "name"]
        verbose_name = "Sponsor"
        verbose_name_plural = "Sponsors"

    def __str__(self):
        return self.name

