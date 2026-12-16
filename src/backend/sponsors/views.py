from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.models import User
from accounts.permissions import IsAdminOrReadOnly
from .models import Sponsor
from .serializers import SponsorSerializer


class SponsorPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = "page_size"
    max_page_size = 100


class SponsorListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    pagination_class = SponsorPagination

    def get(self, request):

        sponsors = Sponsor.objects.all().order_by(
            "display_order",
            "name"
        )

        # Registered users can only view active sponsors
        if request.user.role == User.Role.REGISTERED_USER:
            sponsors = sponsors.filter(is_active=True)

        # ===================================
        # SEARCH: Name
        # ===================================

        search = request.query_params.get("search")

        if search:
            sponsors = sponsors.filter(
                name__icontains=search
            )

        # ===================================
        # FILTER: Level
        # ===================================

        level = request.query_params.get("level")

        if level:
            sponsors = sponsors.filter(
                level=level
            )

        # ===================================
        # FILTER: Status (Active / Inactive)
        # ===================================

        is_active = request.query_params.get("is_active")

        if is_active is not None:
            if is_active.lower() in ["true", "1"]:
                sponsors = sponsors.filter(is_active=True)
            elif is_active.lower() in ["false", "0"]:
                sponsors = sponsors.filter(is_active=False)

        # ===================================
        # PAGINATION
        # ===================================

        paginator = self.pagination_class()

        paginated_sponsors = paginator.paginate_queryset(
            sponsors,
            request
        )

        serializer = SponsorSerializer(
            paginated_sponsors,
            many=True
        )

        return paginator.get_paginated_response(serializer.data)

    def post(self, request):

        serializer = SponsorSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Sponsor created successfully.",
                    "data": serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )


class SponsorDetailAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]

    def get_object(self, pk):

        return get_object_or_404(
            Sponsor,
            pk=pk
        )

    def get(self, request, pk):

        sponsor = self.get_object(pk)

        if (
            request.user.role == User.Role.REGISTERED_USER
            and not sponsor.is_active
        ):
            return Response(
                {
                    "success": False,
                    "message": "Sponsor not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = SponsorSerializer(sponsor)

        return Response(
            {
                "success": True,
                "data": serializer.data
            }
        )

    def put(self, request, pk):

        sponsor = self.get_object(pk)

        serializer = SponsorSerializer(
            sponsor,
            data=request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Sponsor updated successfully.",
                    "data": serializer.data
                }
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):

        sponsor = self.get_object(pk)

        sponsor.delete()

        return Response(
            {
                "success": True,
                "message": "Sponsor deleted successfully."
            },
            status=status.HTTP_200_OK
        )