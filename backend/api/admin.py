from django.contrib import admin
from .models import Scholarship, Resource, SavedScholarship, Application, Notification
@admin.register(Scholarship)
class ScholarshipAdmin(admin.ModelAdmin):
    list_display=['title','provider','country','level','deadline','published','featured','is_sample']
    list_filter=['published','featured','is_sample','country','level','category']
    search_fields=['title','provider','description']
admin.site.register([Resource,SavedScholarship,Application,Notification])
