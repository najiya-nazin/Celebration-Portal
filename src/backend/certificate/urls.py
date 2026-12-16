from django.urls import path
from .views import CertificateListCreateAPIView, CertificateDetailAPIView, MyCertificatesAPIView

urlpatterns = [
    path("", CertificateListCreateAPIView.as_view(), name="certificate-list-create"),
    path("<int:pk>/", CertificateDetailAPIView.as_view(), name="certificate-detail"),
    path("my", MyCertificatesAPIView.as_view(), name="my-certificates"),

]
