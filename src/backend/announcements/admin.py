from django.contrib import admin
from .models import Announcement


@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "is_active",
        "created_at",
        "updated_at",
    )

    list_filter = (
        "is_active",
        "created_at",
    )

    search_fields = (
        "title",
        "description",
    )

    ordering = (
        "-created_at",
    )

    list_display_links = (
        "title",
    )

    list_editable = (
        "is_active",
    )

    list_per_page = 10

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    fieldsets = (
        ("Announcement Information", {
            "fields": (
                "title",
                "description",
                "image",
                "is_active",
            )
        }),
        ("System Information", {
            "fields": (
                "created_at",
                "updated_at",
            )
        }),
    )