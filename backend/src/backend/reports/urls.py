from django.urls import path

from .views import ReportsAPIView, ReportsExcelAPIView, ReportsPDFAPIView

urlpatterns = [

    path(
        "",
        ReportsAPIView.as_view(),
        name="reports"
    ),

    path(
        "export/excel/",
        ReportsExcelAPIView.as_view(),
        name="reports-excel"
    ),

    path(
        "export/pdf/",
        ReportsPDFAPIView.as_view(),
        name="reports-pdf"
    ),

]