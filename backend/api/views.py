from datetime import timedelta
from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core import signing
from django.core.mail import send_mail
from django.db import IntegrityError
from django.db.models import Q, Count
from django.utils import timezone
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.utils.encoding import force_bytes
from rest_framework import viewsets, status, serializers
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import AllowAny, IsAuthenticated, BasePermission
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from .models import Scholarship, SavedScholarship, Application, Resource, Notification
from .serializers import LoginSerializer, ResetConfirmSerializer, RegisterSerializer, ScholarshipSerializer, SavedSerializer, ApplicationSerializer, ResourceSerializer, NotificationSerializer
class CanManageContent(BasePermission):
    def has_permission(self,request,view):
        action = getattr(view, 'action', '')
        codename = {'create':'add', 'update':'change', 'partial_update':'change', 'destroy':'delete'}.get(action, 'view')
        return request.user.is_authenticated and (request.user.is_superuser or request.user.has_perm(f'api.{codename}_scholarship'))
class ScholarshipViewSet(viewsets.ModelViewSet):
    serializer_class = ScholarshipSerializer
    def get_permissions(self): return [AllowAny()] if self.action in ['list','retrieve','featured','categories'] else [CanManageContent()]
    def get_queryset(self):
        qs = Scholarship.objects.all()
        if not (self.request.user.is_authenticated and (self.request.user.is_superuser or self.request.user.has_perm('api.change_scholarship'))):
            qs = qs.filter(published=True,deadline__gte=timezone.localdate())
        for field in ['level','country','funding','category']:
            value = self.request.query_params.get(field)
            if value: qs = qs.filter(**{field:value})
        q = self.request.query_params.get('q','')
        if q: qs = qs.filter(Q(title__icontains=q)|Q(provider__icontains=q)|Q(description__icontains=q)|Q(field_of_study__icontains=q))
        if self.request.query_params.get('sort') == 'title': qs = qs.order_by('title','id')
        return qs
    @action(detail=False)
    def featured(self,request):
        return Response(self.get_serializer(self.get_queryset().filter(featured=True)[:6],many=True).data)
    @action(detail=False)
    def categories(self,request): return Response(list(self.get_queryset().values_list('category',flat=True).distinct()))
class OwnerViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    def perform_create(self,serializer):
        try: serializer.save(user=self.request.user)
        except IntegrityError: raise serializers.ValidationError('You already added this opportunity.')
class SavedViewSet(OwnerViewSet):
    serializer_class = SavedSerializer
    def get_queryset(self): return SavedScholarship.objects.filter(user=self.request.user).select_related('scholarship')
class ApplicationViewSet(OwnerViewSet):
    serializer_class = ApplicationSerializer
    def get_queryset(self): return Application.objects.filter(user=self.request.user).select_related('scholarship')
class ResourceViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = ResourceSerializer
    queryset = Resource.objects.filter(published=True)
    lookup_field = 'slug'
class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    def get_queryset(self): return Notification.objects.filter(user=self.request.user)
    @action(detail=True,methods=['post'])
    def read(self,request,pk=None):
        item=self.get_object(); item.read=True; item.save(update_fields=['read']);return Response(self.get_serializer(item).data)
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer=RegisterSerializer(data=request.data);serializer.is_valid(raise_exception=True)
    data=serializer.validated_data
    if not settings.DEBUG and not (settings.EMAIL_HOST and settings.DEFAULT_FROM_EMAIL and settings.FRONTEND_URL):
        return Response({'detail':'Registration is not open until email delivery is configured.'},status=503)
    try: user=get_user_model().objects.create_user(username=data['email'],email=data['email'],password=data['password'],is_active=False)
    except IntegrityError: return Response({'detail':'An account with this email already exists.'},status=400)
    token=signing.dumps({'user':user.pk},salt='verify-email')
    try: send_mail('Confirm your Academia Hub email',f'Confirm your email: {settings.FRONTEND_URL}/verify-email?token={token}',settings.DEFAULT_FROM_EMAIL,[user.email])
    except Exception:
        user.delete()
        return Response({'detail':'Email could not be sent. Please try again later.'},status=503)
    return Response({'detail':'Check your email to confirm your account.'},status=201)
@api_view(['POST'])
@permission_classes([AllowAny])
def verify_email(request):
    try:
        data=signing.loads(request.data.get('token',''),salt='verify-email',max_age=86400)
        user=get_user_model().objects.get(pk=data['user']);user.is_active=True;user.save(update_fields=['is_active'])
    except (signing.BadSignature,get_user_model().DoesNotExist,KeyError,TypeError): return Response({'detail':'Invalid or expired confirmation link.'},status=400)
    return Response({'detail':'Email confirmed. You can now sign in.'})
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    serializer=LoginSerializer(data=request.data);serializer.is_valid(raise_exception=True)
    user=authenticate(username=serializer.validated_data['email'].strip().lower(),password=serializer.validated_data['password'])
    if not user:return Response({'detail':'Incorrect credentials or unconfirmed email.'},status=400)
    token,_=Token.objects.get_or_create(user=user)
    return Response({'token':token.key,'user':{'email':user.email,'is_staff':user.is_staff}})
@api_view(['POST'])
def logout(request):
    Token.objects.filter(user=request.user).delete();return Response({'detail':'Signed out.'})
@api_view(['GET'])
def account(request): return Response({'email':request.user.email,'is_staff':request.user.is_staff})
@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset(request):
    email=str(request.data.get('email','')).strip().lower()
    user=get_user_model().objects.filter(email=email,is_active=True).first()
    if user:
        uid=urlsafe_base64_encode(force_bytes(user.pk));token=default_token_generator.make_token(user)
        try: send_mail('Reset your Academia Hub password',f'{settings.FRONTEND_URL}/reset-password?uid={uid}&token={token}',settings.DEFAULT_FROM_EMAIL,[user.email])
        except Exception: pass
    return Response({'detail':'If an active account exists, a reset link has been sent.'})
@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_confirm(request):
    serializer=ResetConfirmSerializer(data=request.data);serializer.is_valid(raise_exception=True)
    data=serializer.validated_data
    try:user=get_user_model().objects.get(pk=force_str(urlsafe_base64_decode(data['uid'])))
    except (ValueError,TypeError,OverflowError,get_user_model().DoesNotExist):return Response({'detail':'Invalid reset link.'},status=400)
    if not default_token_generator.check_token(user,data['token']):return Response({'detail':'Invalid or expired reset link.'},status=400)
    password=data['password']
    try: validate_password(password,user)
    except DjangoValidationError as error: return Response({'password':error.messages},status=400)
    user.set_password(password);user.save();Token.objects.filter(user=user).delete()
    return Response({'detail':'Password updated. Sign in with your new password.'})
@api_view(['GET'])
def dashboard(request):
    saved=SavedScholarship.objects.filter(user=request.user)
    applications=Application.objects.filter(user=request.user)
    deadlines=Scholarship.objects.filter(savedscholarship__user=request.user,deadline__range=[timezone.localdate(),timezone.localdate()+timedelta(days=30)]).order_by('deadline')[:10]
    return Response({'saved_count':saved.count(),'application_count':applications.count(),'statuses':list(applications.values('status').annotate(count=Count('id'))),'upcoming_deadlines':ScholarshipSerializer(deadlines,many=True).data,'notifications':NotificationSerializer(Notification.objects.filter(user=request.user,read=False)[:10],many=True).data,'recommendations_enabled':False})
@api_view(['GET'])
def admin_dashboard(request):
    if not request.user.is_staff:return Response({'detail':'Administrator access required.'},status=403)
    return Response({'students':get_user_model().objects.filter(is_staff=False).count(),'scholarships':Scholarship.objects.count(),'published':Scholarship.objects.filter(published=True).count(),'pending':Scholarship.objects.filter(published=False).count(),'expired':Scholarship.objects.filter(deadline__lt=timezone.localdate()).count(),'saved':SavedScholarship.objects.count(),'applications':Application.objects.count()})
