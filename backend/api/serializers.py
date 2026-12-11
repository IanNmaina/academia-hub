from django.core.exceptions import ValidationError as DjangoValidationError
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import Scholarship, SavedScholarship, Application, Resource, Notification
class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=150)
    password = serializers.CharField(write_only=True)
    def validate_email(self, value):
        value = value.strip().lower()
        if get_user_model().objects.filter(username=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value
    def validate(self, data):
        try: validate_password(data['password'], get_user_model()(username=data['email'],email=data['email']))
        except DjangoValidationError as error: raise serializers.ValidationError({'password': error.messages})
        return data
class ScholarshipSerializer(serializers.ModelSerializer):
    initials = serializers.SerializerMethodField()
    tone = serializers.SerializerMethodField()
    class Meta:
        model = Scholarship
        fields = '__all__'
        read_only_fields = ['created_at','updated_at']
    def get_initials(self,obj): return ''.join(w[0] for w in obj.provider.split()[:2]).upper()
    def get_tone(self,obj): return 'navy'
    def validate(self,data):
        instance = self.instance
        published = data.get('published', instance.published if instance else False)
        sample = data.get('is_sample', instance.is_sample if instance else False)
        url = data.get('official_url', instance.official_url if instance else '')
        if published and not sample and not url:
            raise serializers.ValidationError('Verified published opportunities require an official application URL.')
        return data
class SavedSerializer(serializers.ModelSerializer):
    detail = ScholarshipSerializer(source='scholarship',read_only=True)
    scholarship = serializers.PrimaryKeyRelatedField(queryset=Scholarship.objects.filter(published=True))
    class Meta:
        model = SavedScholarship
        fields = ['id','scholarship','detail','created_at']
class ApplicationSerializer(serializers.ModelSerializer):
    detail = ScholarshipSerializer(source='scholarship',read_only=True)
    scholarship = serializers.PrimaryKeyRelatedField(queryset=Scholarship.objects.filter(published=True))
    class Meta:
        model = Application
        fields = ['id','scholarship','detail','status','notes','updated_at']
        read_only_fields = ['updated_at']
class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resource
        fields = '__all__'
class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id','message','read','created_at']
        read_only_fields = ['message','created_at']

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=150)
    password = serializers.CharField(write_only=True, max_length=512)
class ResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField(max_length=200)
    token = serializers.CharField(max_length=200)
    password = serializers.CharField(write_only=True, max_length=512)
