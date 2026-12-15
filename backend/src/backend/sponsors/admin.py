from django.contrib import admin

from .models import Sponsor


@admin.register(Sponsor)
class SponsorAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "name",
        "level",
        "display_order",
        "is_active",
        "created_at",
    )

    list_filter = (
        "level",
        "is_active",
    )

    search_fields = (
        "name",
        "description",
    )

    ordering = (
        "display_order",
        "name",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    fieldsets = (

        (
            "Sponsor Information",
            {
                "fields": (
                    "name",
                    "logo",
                    "promo_media",
                    "level",
                    "website",
                    "description",
                )
            },
        ),

        (
            "Settings",
            {
                "fields": (
                    "display_order",
                    "is_active",
                )
            },
        ),

        (
            "System Information",
            {
                "fields": (
                    "created_at",
                    "updated_at",
                )
            },
        ),

    )
