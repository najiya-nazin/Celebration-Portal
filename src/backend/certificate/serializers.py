from rest_framework import serializers

from .models import Certificate
from .pdf_generator import generate_certificate_pdf
from .preview_generator import generate_certificate_preview


class CertificateSerializer(serializers.ModelSerializer):

    user_name = serializers.SerializerMethodField()

    user_email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    game_title = serializers.CharField(
        source="game.title",
        read_only=True
    )

    issued_by_name = serializers.SerializerMethodField()

    certificate_file = serializers.SerializerMethodField()

    certificate_preview = serializers.SerializerMethodField()

    class Meta:

        model = Certificate

        fields = [
            "id",
            "user",
            "user_name",
            "user_email",
            "game",
            "game_title",
            "certificate_type",

            # PDF
            "certificate_file",

            # Preview image
            "certificate_preview",

            "issued_by",
            "issued_by_name",
            "issued_at",
        ]

        read_only_fields = [
            "id",
            "certificate_file",
            "certificate_preview",
            "issued_by",
            "issued_at",
        ]

    # =========================================================
    # USER FULL NAME
    # =========================================================

    def get_user_name(self, obj):

        first_name = (
            obj.user.first_name or ""
        ).strip()

        last_name = (
            obj.user.last_name or ""
        ).strip()

        full_name = (
            f"{first_name} {last_name}"
        ).strip()

        return full_name or obj.user.email

    # =========================================================
    # ISSUED BY NAME
    # =========================================================

    def get_issued_by_name(self, obj):

        if not obj.issued_by:
            return None

        first_name = (
            obj.issued_by.first_name or ""
        ).strip()

        last_name = (
            obj.issued_by.last_name or ""
        ).strip()

        full_name = (
            f"{first_name} {last_name}"
        ).strip()

        return full_name or obj.issued_by.email

    # =========================================================
    # PDF URL
    # =========================================================

    def get_certificate_file(self, obj):

        if not obj.certificate_file:
            return None

        request = self.context.get("request")

        url = obj.certificate_file.url

        if request:
            return request.build_absolute_uri(url)

        return url

    # =========================================================
    # PREVIEW URL
    # =========================================================

    def get_certificate_preview(self, obj):

        if not obj.certificate_preview:
            return None

        request = self.context.get("request")

        url = obj.certificate_preview.url

        if request:
            return request.build_absolute_uri(url)

        return url

    # =========================================================
    # DUPLICATE VALIDATION
    # =========================================================

    def validate(self, attrs):

        user = attrs.get(
            "user",
            getattr(self.instance, "user", None)
        )

        game = attrs.get(
            "game",
            getattr(self.instance, "game", None)
        )

        certificate_type = attrs.get(
            "certificate_type",
            getattr(
                self.instance,
                "certificate_type",
                None
            )
        )

        queryset = Certificate.objects.filter(
            user=user,
            game=game,
            certificate_type=certificate_type
        )

        if self.instance:
            queryset = queryset.exclude(
                pk=self.instance.pk
            )

        if queryset.exists():

            raise serializers.ValidationError(
                "This user already has a certificate "
                "of this type for this game."
            )

        return attrs

    # =========================================================
    # CREATE CERTIFICATE
    # =========================================================

    def create(self, validated_data):

        request = self.context.get("request")

        # -----------------------------------------------------
        # Create database object first
        # -----------------------------------------------------

        certificate = Certificate.objects.create(
            **validated_data,
            issued_by=request.user if request else None
        )

        # -----------------------------------------------------
        # Get user name
        # -----------------------------------------------------

        first_name = (
            certificate.user.first_name or ""
        ).strip()

        last_name = (
            certificate.user.last_name or ""
        ).strip()

        user_name = (
            f"{first_name} {last_name}"
        ).strip()

        if not user_name:
            user_name = certificate.user.email

        # -----------------------------------------------------
        # Generate PDF
        # -----------------------------------------------------

        pdf_file = generate_certificate_pdf(
            user_name=user_name,
            game_title=certificate.game.title,
            certificate_type=certificate.certificate_type,
            issued_at=certificate.issued_at,
            certificate_id=certificate.id
        )

        # -----------------------------------------------------
        # Save PDF
        # -----------------------------------------------------

        certificate.certificate_file.save(
            pdf_file.name,
            pdf_file,
            save=True
        )

        # -----------------------------------------------------
        # Generate preview from PDF
        # -----------------------------------------------------

        preview_file = generate_certificate_preview(
            certificate
        )

        # -----------------------------------------------------
        # Save preview
        # -----------------------------------------------------

        if preview_file:

            certificate.certificate_preview.save(
                preview_file.name,
                preview_file,
                save=True
            )

        return certificate
