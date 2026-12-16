from django.db import models
from accounts.models import User


class Rating(models.IntegerChoices):
    ONE = 1, "1 Star"
    TWO = 2, "2 Stars"
    THREE = 3, "3 Stars"
    FOUR = 4, "4 Stars"
    FIVE = 5, "5 Stars"


class Feedback(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="feedbacks"
    )

    subject = models.CharField(
        max_length=150
    )

    message = models.TextField(
        null=True,
        blank=True
    )

    rating = models.PositiveSmallIntegerField(
        choices=Rating.choices,
        default=5
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        db_table = "feedbacks"
        ordering = ["-created_at"]
        verbose_name = "Feedback"
        verbose_name_plural = "Feedback"

    def __str__(self):
        return f"{self.user.email} - {self.subject}"


