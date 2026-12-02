from rest_framework import serializers
from .models import Lead


class LeadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = [
            "id",
            "name",
            "email",
            "phone",
            "status",
            "follow_up_date",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_name(self, value: str) -> str:
        trimmed = value.strip()
        if not trimmed:
            raise serializers.ValidationError("Name must be non-empty.")
        return trimmed

    def validate_email(self, value):
        if isinstance(value, str):
            trimmed = value.strip()
            return trimmed or None
        return value

    def validate_phone(self, value):
        if isinstance(value, str):
            trimmed = value.strip()
            return trimmed or None
        return value

    def validate(self, attrs):
        email = attrs.get("email", self.instance.email if self.instance else None)
        phone = attrs.get("phone", self.instance.phone if self.instance else None)

        has_email = bool(email and str(email).strip())
        has_phone = bool(phone and str(phone).strip())

        if not has_email and not has_phone:
            raise serializers.ValidationError(
                "At least one of email or phone must be provided."
            )
        return attrs
