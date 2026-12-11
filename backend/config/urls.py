from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from api import views
router=DefaultRouter()
router.register('scholarships',views.ScholarshipViewSet,basename='scholarship')
router.register('student/saved-scholarships',views.SavedViewSet,basename='saved')
router.register('applications',views.ApplicationViewSet,basename='application')
router.register('resources',views.ResourceViewSet,basename='resource')
router.register('notifications',views.NotificationViewSet,basename='notification')
urlpatterns=[path('django-admin/',admin.site.urls),path('api/',include(router.urls)),path('api/auth/register/',views.register),path('api/auth/login/',views.login),path('api/auth/logout/',views.logout),path('api/auth/account/',views.account),path('api/auth/verify-email/',views.verify_email),path('api/auth/password-reset/',views.password_reset),path('api/auth/password-reset-confirm/',views.password_reset_confirm),path('api/student/dashboard/',views.dashboard),path('api/admin/dashboard/',views.admin_dashboard)]
