from rest_framework.permissions import BasePermission, SAFE_METHODS
from accounts.models import User


class IsAdmin(BasePermission):
    """
    Allows access only to Admin users.
    """

    message = "Only administrators can perform this action."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == User.Role.ADMIN
        )


class IsRegisteredUser(BasePermission):
    """
    Allows access only to Registered Users.
    """

    message = "Only registered users can perform this action."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == User.Role.REGISTERED_USER
        )


class IsAdminOrReadOnly(BasePermission):
    """
    Admin:
        Full CRUD

    Registered User:
        Read Only (GET, HEAD, OPTIONS)
    """

    message = "You do not have permission to perform this action."

    def has_permission(self, request, view):

        if not request.user.is_authenticated:
            return False

        if request.method in SAFE_METHODS:
            return True

        return request.user.role == User.Role.ADMIN
