from django.db.models import Q
from rest_framework.pagination import PageNumberPagination
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from accounts.permissions import IsAdminOrReadOnly
from .models import GalleryCategory, GalleryImage
from .serializers import (
    GalleryCategorySerializer,
    GalleryImageSerializer,
)


class GalleryImagePagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = "page_size"
    max_page_size = 100


class GalleryCategoryListCreateAPIView(APIView):

    permission_classes = [IsAdminOrReadOnly]

    def get(self, request):

        categories = GalleryCategory.objects.all()

        serializer = GalleryCategorySerializer(
            categories,
            many=True
        )

        return Response(serializer.data)

    def post(self, request):

        serializer = GalleryCategorySerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "message": "Gallery category created successfully.",
                    "data": serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class GalleryCategoryDetailAPIView(APIView):

    permission_classes = [IsAdminOrReadOnly]

    def get_object(self, pk):

        try:
            return GalleryCategory.objects.get(pk=pk)

        except GalleryCategory.DoesNotExist:
            return None

    def get(self, request, pk):

        category = self.get_object(pk)

        if not category:
            return Response(
                {"error": "Gallery category not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = GalleryCategorySerializer(category)

        return Response(serializer.data)

    def put(self, request, pk):

        category = self.get_object(pk)

        if not category:
            return Response(
                {"error": "Gallery category not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = GalleryCategorySerializer(
            category,
            data=request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "message": "Gallery category updated successfully.",
                    "data": serializer.data
                }
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):

        category = self.get_object(pk)

        if not category:
            return Response(
                {"error": "Gallery category not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        category.delete()

        return Response(
            {
                "message": "Gallery category deleted successfully."
            },
            status=status.HTTP_200_OK
        )


class GalleryImageListCreateAPIView(APIView):

    permission_classes = [IsAdminOrReadOnly]
    pagination_class = GalleryImagePagination

    def get(self, request):

        images = GalleryImage.objects.select_related("category")

        # ===================================
        # FILTER: Category
        # ===================================

        category = request.query_params.get("category")

        if category:
            images = images.filter(category_id=category)

        # ===================================
        # FILTER: Featured
        # ===================================

        is_featured = request.query_params.get("is_featured")

        if is_featured is not None:
            if is_featured.lower() in ["true", "1"]:
                images = images.filter(is_featured=True)
            elif is_featured.lower() in ["false", "0"]:
                images = images.filter(is_featured=False)

        # ===================================
        # SEARCH: Title / Description
        # ===================================

        search = request.query_params.get("search")

        if search:
            images = images.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )

        # ===================================
        # PAGINATION
        # ===================================

        paginator = self.pagination_class()

        paginated_images = paginator.paginate_queryset(
            images,
            request
        )

        serializer = GalleryImageSerializer(
            paginated_images,
            many=True,
            context={"request": request}
        )

        return paginator.get_paginated_response(serializer.data)

    def post(self, request):

        serializer = GalleryImageSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "message": "Gallery image uploaded successfully.",
                    "data": serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class GalleryImageDetailAPIView(APIView):

    permission_classes = [IsAdminOrReadOnly]

    def get_object(self, pk):

        try:
            return GalleryImage.objects.get(pk=pk)

        except GalleryImage.DoesNotExist:
            return None

    def get(self, request, pk):

        image = self.get_object(pk)

        if not image:
            return Response(
                {"error": "Gallery image not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = GalleryImageSerializer(
            image,
            context={"request": request}
        )

        return Response(serializer.data)

    def put(self, request, pk):

        image = self.get_object(pk)

        if not image:
            return Response(
                {"error": "Gallery image not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = GalleryImageSerializer(
            image,
            data=request.data,
            partial=True,
            context={"request": request}
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "message": "Gallery image updated successfully.",
                    "data": serializer.data
                }
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):

        image = self.get_object(pk)

        if not image:
            return Response(
                {"error": "Gallery image not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        image.delete()

        return Response(
            {
                "message": "Gallery image deleted successfully."
            },
            status=status.HTTP_200_OK
        )
