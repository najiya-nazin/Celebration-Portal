from django.contrib.auth import authenticate
from rest_framework import serializers
from .models import User, PasswordResetOTP


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "profile_image",
            "role",

            # Account status
            "is_active",
            "is_verified",
            "is_staff",
            "is_superuser",

            # Account activity
            "last_login",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "role",
            "is_active",
            "is_verified",
            "is_staff",
            "is_superuser",
            "last_login",
            "created_at",
            "updated_at",
        ]


class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "phone_number",
            "profile_image",
        ]

    def validate_phone_number(self, value):
        user = self.instance
        cleaned = (value or "").strip()
        if not cleaned:
            return None

        if (
                User.objects.exclude(pk=user.pk)
                .filter(phone_number=cleaned)
                .exists()
        ):
            raise serializers.ValidationError(
                "This phone number is already registered."
            )
        return cleaned


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, style={"input_type": "password"}, min_length=8)
    confirm_password = serializers.CharField(write_only=True, style={"input_type": "password"},)

    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "profile_image",
            "password",
            "confirm_password",
        ]

    def validate_email(self, value):
        cleaned = (value or "").strip()
        if User.objects.filter(email__iexact=cleaned).exists():
            raise serializers.ValidationError(
                "A user with this email already exists."
            )
        return cleaned

    def validate_phone_number(self, value):
        cleaned = (value or "").strip()
        if not cleaned:
            return None
        if User.objects.filter(phone_number=cleaned).exists():
            raise serializers.ValidationError(
                "This phone number is already registered."
            )
        return cleaned

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError(
                {"confirm_password": "Passwords do not match."}
            )
        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password")
        password = validated_data.pop("password")

        return User.objects.create_user(
            password=password,
            **validated_data
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, style={"input_type": "password"},)

    def validate(self, attrs):
        email = (attrs.get("email") or "").strip()
        password = attrs.get("password")

        user = authenticate(
            username=email,
            password=password,
        )
        if not user and email:
            matched_user = User.objects.filter(email__iexact=email).first()
            if matched_user:
                user = authenticate(
                    username=matched_user.email,
                    password=password,
                )

        if not user:
            raise serializers.ValidationError(
                "Invalid email or password."
            )

        if not user.is_active:
            raise serializers.ValidationError(
                "Your account has been deactivated."
            )

        attrs["user"] = user
        return attrs

    @property
    def validated_user(self):
        return self.validated_data["user"]


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True, style={"input_type": "password"},)
    new_password = serializers.CharField(write_only=True, style={"input_type": "password"}, min_length=8,)
    confirm_password = serializers.CharField(write_only=True, style={"input_type": "password"},)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError(
                {"confirm_password": "Passwords do not match."}
            )
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        if not User.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                "No account found with this email."
            )
        return value


class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

    otp = serializers.CharField(max_length=6)

    new_password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    confirm_password = serializers.CharField(
        write_only=True
    )

    def validate(self, attrs):

        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs
