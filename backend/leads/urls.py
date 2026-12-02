from django.urls import path
from .views import LeadBulkDeleteView, LeadDetailView, LeadListCreateView, LeadStatsView

urlpatterns = [
    path("leads/", LeadListCreateView.as_view(), name="lead-list-create"),
    path("leads/bulk-delete/", LeadBulkDeleteView.as_view(), name="lead-bulk-delete"),
    path("leads/stats/", LeadStatsView.as_view(), name="lead-stats"),
    path("leads/<int:pk>/", LeadDetailView.as_view(), name="lead-detail"),
]
