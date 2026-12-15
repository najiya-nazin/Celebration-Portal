from django.contrib import admin
from .models import GalleryCategory, GalleryImage


@admin.register(GalleryCategory)
class GalleryCategoryAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "name",
        "created_at",
        "updated_at",
    )

    search_fields = (
        "name",
    )

    ordering = (
        "name",
    )


@admin.register(GalleryImage)
class GalleryImageAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "title",
        "category",
        "is_featured",
        "uploaded_at",
    )

    list_filter = (
        "category",
        "is_featured",
    )

    search_fields = (
        "title",
        "description",
        "category__name",
    )

    list_editable = (
        "is_featured",
    )

    readonly_fields = (
        "uploaded_at",
        "updated_at",
    )

    ordering = (
        "-uploaded_at",
    )

    fieldsets = (
        (
            "Gallery Information",
            {
                "fields": (
                    "title",
                    "category",
                    "description",
                    "image",
                    "is_featured",
                )
            },
        ),
        (
            "Timestamps",
            {
                "fields": (
                    "uploaded_at",
                    "updated_at",
                )
            },
        ),
    )
