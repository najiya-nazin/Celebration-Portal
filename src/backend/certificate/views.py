from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdmin
from .models import Certificate
from .serializers import CertificateSerializer


class CertificatePagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 100


class CertificateListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdmin]
    pagination_class = CertificatePagination

    def get(self, request):

        certificates = Certificate.objects.select_related(
            "user", "game", "issued_by"
        ).order_by("-issued_at")

        # ===================================
        # SEARCH: User name / email / Game title
        # ===================================

        search = request.query_params.get("search")

        if search:
            certificates = certificates.filter(
                Q(user__first_name__icontains=search) |
                Q(user__last_name__icontains=search) |
                Q(user__email__icontains=search) |
                Q(game__title__icontains=search)
            )

        # ===================================
        # FILTER: Certificate Type
        # ===================================

        certificate_type = request.query_params.get("certificate_type")

        if certificate_type:
            certificates = certificates.filter(certificate_type=certificate_type)

        # ===================================
        # FILTER: Game
        # ===================================

        game_id = request.query_params.get("game")

        if game_id:
            certificates = certificates.filter(game_id=game_id)

        # ===================================
        # PAGINATION
        # ===================================

        paginator = self.pagination_class()

        paginated_certificates = paginator.paginate_queryset(certificates, request)

        serializer = CertificateSerializer(
            paginated_certificates,
            many=True,
            context={"request": request}
        )

        return paginator.get_paginated_response(serializer.data)

    def post(self, request):

        serializer = CertificateSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            certificate = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Certificate issued successfully.",
                    "data": CertificateSerializer(certificate, context={"request": request}).data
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


class CertificateDetailAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdmin]

    def get_object(self, pk):
        return get_object_or_404(
            Certificate.objects.select_related("user", "game", "issued_by"),
            pk=pk
        )

    def get(self, request, pk):

        certificate = self.get_object(pk)

        serializer = CertificateSerializer(certificate, context={"request": request})

        return Response({"success": True, "data": serializer.data})

    def delete(self, request, pk):

        certificate = self.get_object(pk)
        certificate.delete()

        return Response(
            {
                "success": True,
                "message": "Certificate deleted successfully."
            },
            status=status.HTTP_200_OK
        )


class MyCertificatesAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        certificates = (
            Certificate.objects
            .filter(user=request.user)
            .select_related("game", "issued_by")
            .order_by("-issued_at")
        )

        serializer = CertificateSerializer(
            certificates,
            many=True,
            context={"request": request}
        )

        return Response({
            "success": True,
            "count": certificates.count(),
            "data": serializer.data
        })
