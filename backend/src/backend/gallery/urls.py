from django.urls import path

from .views import (
    GalleryCategoryListCreateAPIView,
    GalleryCategoryDetailAPIView,
    GalleryImageListCreateAPIView,
    GalleryImageDetailAPIView,
)

urlpatterns = [

    # Gallery Categories

    path(
        "categories/",
        GalleryCategoryListCreateAPIView.as_view(),
        name="gallery-category-list-create",
    ),

    path(
        "categories/<int:pk>/",
        GalleryCategoryDetailAPIView.as_view(),
        name="gallery-category-detail",
    ),

    # Gallery Images

    path(
        "images/",
        GalleryImageListCreateAPIView.as_view(),
        name="gallery-image-list-create",
    ),

    path(
        "images/<int:pk>/",
        GalleryImageDetailAPIView.as_view(),
        name="gallery-image-detail",
    ),

]