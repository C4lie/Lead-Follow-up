from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Lead
from .serializers import LeadSerializer


class LeadListCreateView(generics.ListCreateAPIView):
    serializer_class = LeadSerializer

    def get_queryset(self):
        queryset = Lead.objects.all()
        search = (self.request.query_params.get("search") or "").strip()
        status_param = (self.request.query_params.get("status") or "").strip()

        if search:
            queryset = queryset.filter(name__icontains=search)

        if status_param and status_param.lower() != "all":
            queryset = queryset.filter(status__iexact=status_param)

        return queryset


class LeadDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Lead.objects.all()
    serializer_class = LeadSerializer


class LeadBulkDeleteView(APIView):
    def post(self, request):
        ids = request.data.get("ids")
        if not isinstance(ids, list) or not ids:
            return Response(
                {"detail": "Provide a non-empty list of lead IDs."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        valid_ids = [item for item in ids if isinstance(item, int) and not isinstance(item, bool)]
        if len(valid_ids) != len(ids):
            return Response(
                {"detail": "All lead IDs must be integers."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        deleted_count, _ = Lead.objects.filter(id__in=valid_ids).delete()
        return Response({"deleted": deleted_count}, status=status.HTTP_200_OK)


class LeadStatsView(APIView):
    def get(self, request):
        today = timezone.localdate()
        stats = Lead.objects.aggregate(
            total=Count("id"),
            new=Count("id", filter=Q(status=Lead.Status.NEW)),
            contacted=Count("id", filter=Q(status=Lead.Status.CONTACTED)),
            won=Count("id", filter=Q(status=Lead.Status.WON)),
            lost=Count("id", filter=Q(status=Lead.Status.LOST)),
            overdue=Count(
                "id",
                filter=Q(
                    status__in=[Lead.Status.NEW, Lead.Status.CONTACTED],
                    follow_up_date__isnull=False,
                    follow_up_date__lt=today,
                ),
            ),
        )
        return Response(stats)
