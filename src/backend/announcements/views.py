from django.db.models import Q
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from accounts.permissions import IsAdminOrReadOnly
from .models import Announcement
from .serializers import AnnouncementSerializer


class AnnouncementListCreateAPIView(APIView):

    permission_classes = [IsAdminOrReadOnly]

    def get(self, request):

        # ==========================================
        # BASE QUERYSET
        # ==========================================

        if request.user.role == "ADMIN":

            announcements = Announcement.objects.all()

        else:

            announcements = Announcement.objects.filter(
                is_active=True
            )

        # ==========================================
        # SEARCH
        # ==========================================

        search = request.query_params.get(
            "search",
            ""
        ).strip()

        if search:
            announcements = announcements.filter(
                Q(title__icontains=search)
            )

        # ==========================================
        # STATUS FILTER
        # ==========================================

        status_filter = request.query_params.get(
            "status",
            "all"
        ).lower()

        if status_filter == "active":

            announcements = announcements.filter(
                is_active=True
            )

        elif status_filter == "inactive":

            announcements = announcements.filter(
                is_active=False
            )

        # ==========================================
        # ORDERING
        # ==========================================

        announcements = announcements.order_by(
            "-created_at"
        )

        total_count = announcements.count()

        active_count = announcements.filter(
            is_active=True
        ).count()

        inactive_count = announcements.filter(
            is_active=False
        ).count()

        # ==========================================
        # PAGINATION
        # ==========================================

        paginator = PageNumberPagination()

        paginator.page_size = 5

        page = paginator.paginate_queryset(
            announcements,
            request
        )

        # ==========================================
        # SERIALIZER
        # ==========================================

        serializer = AnnouncementSerializer(
            page,
            many=True
        )

        # ==========================================
        # RESPONSE
        # ==========================================

        return Response(
            {
                "success": True,

                "message":
                    "Announcements retrieved successfully.",

                "count":
                    total_count,

                "active_count":
                    active_count,

                "inactive_count":
                    inactive_count,

                "current_page":
                    int(
                        request.query_params.get(
                            "page",
                            1
                        )
                    ),

                "page_size":
                    paginator.page_size,

                "next":
                    paginator.get_next_link(),

                "previous":
                    paginator.get_previous_link(),

                "data":
                    serializer.data
            },

            status=status.HTTP_200_OK
        )

    def post(self, request):

        print(request.data)
        print(request.FILES)

        serializer = AnnouncementSerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Announcement created successfully.",
                    "data": serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        print(serializer.errors)

        return Response(
            {
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )


class AnnouncementDetailAPIView(APIView):
    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser]

    def get_object(self, pk, user):

        if user.role == "ADMIN":
            return get_object_or_404(
                Announcement,
                pk=pk
            )

        return get_object_or_404(
            Announcement,
            pk=pk,
            is_active=True
        )

    def get(self, request, pk):

        announcement = self.get_object(
            pk,
            request.user
        )

        serializer = AnnouncementSerializer(
            announcement
        )

        return Response(
            {
                "success": True,
                "message": "Announcement retrieved successfully.",
                "data": serializer.data
            },
            status=status.HTTP_200_OK
        )

    def put(self, request, pk):

        announcement = self.get_object(
            pk,
            request.user
        )

        serializer = AnnouncementSerializer(
            announcement,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Announcement updated successfully.",
                    "data": serializer.data
                },
                status=status.HTTP_200_OK
            )

        return Response(
            {
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):

        announcement = self.get_object(
            pk,
            request.user
        )

        announcement.delete()

        return Response(
            {
                "success": True,
                "message": "Announcement deleted successfully."
            },
            status=status.HTTP_200_OK
        )
