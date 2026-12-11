from datetime import timedelta
from django.contrib.auth import get_user_model
from django.core import mail, signing
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient
from .models import Scholarship, Application, SavedScholarship
@override_settings(DEBUG=True, DEFAULT_FROM_EMAIL='accounts@example.test')
class PlatformTests(TestCase):
    def setUp(self):
        self.client=APIClient()
        self.user=get_user_model().objects.create_user(username='student@example.test',email='student@example.test',password='A-strong-secret-476!')
        self.other=get_user_model().objects.create_user(username='other@example.test',password='A-strong-secret-476!')
        self.item=Scholarship.objects.create(title='Example scholarship',provider='Example University',description='Example only',country='Kenya',level='Masters',funding='Fully funded',category='University',eligibility='Degree',deadline=timezone.localdate()+timedelta(days=20),published=True,is_sample=True)
    def test_public_listing_excludes_drafts_and_expired(self):
        Scholarship.objects.create(title='Draft',provider='X',description='X',country='Kenya',level='Masters',funding='Grant',category='X',eligibility='X',deadline=timezone.localdate()+timedelta(days=3))
        self.assertEqual(self.client.get('/api/scholarships/').data['count'],1)
        self.item.deadline=timezone.localdate()-timedelta(days=1);self.item.save()
        self.assertEqual(self.client.get('/api/scholarships/').data['count'],0)
    def test_filters_combine(self):
        self.assertEqual(self.client.get('/api/scholarships/?level=Masters&country=Kenya').data['count'],1)
        self.assertEqual(self.client.get('/api/scholarships/?level=PhD&country=Kenya').data['count'],0)
    def test_student_cannot_manage_scholarships(self):
        self.client.force_authenticate(self.user)
        self.assertEqual(self.client.patch(f'/api/scholarships/{self.item.id}/',{'published':False}).status_code,403)
    def test_admin_can_manage_scholarships(self):
        self.user.is_staff=True;self.user.is_superuser=True;self.user.save()
        self.client.force_authenticate(self.user)
        self.assertEqual(self.client.patch(f'/api/scholarships/{self.item.id}/',{'featured':True}).status_code,200)
        self.item.refresh_from_db();self.assertTrue(self.item.featured)
    def test_saved_records_are_owner_only(self):
        self.client.force_authenticate(self.user)
        response=self.client.post('/api/student/saved-scholarships/',{'scholarship':self.item.id})
        self.assertEqual(response.status_code,201)
        self.assertEqual(SavedScholarship.objects.get().user,self.user)
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get('/api/student/saved-scholarships/').data['count'],0)
        self.assertEqual(self.client.delete(f'/api/student/saved-scholarships/{response.data["id"]}/').status_code,404)
    def test_duplicate_save_rejected(self):
        self.client.force_authenticate(self.user)
        self.client.post('/api/student/saved-scholarships/',{'scholarship':self.item.id})
        self.assertEqual(self.client.post('/api/student/saved-scholarships/',{'scholarship':self.item.id}).status_code,400)
    def test_application_status_and_notes_owner_only(self):
        self.client.force_authenticate(self.user)
        response=self.client.post('/api/applications/',{'scholarship':self.item.id,'status':'Preparing','notes':'Request reference'})
        self.assertEqual(response.status_code,201)
        self.assertEqual(self.client.patch(f'/api/applications/{response.data["id"]}/',{'status':'Submitted'}).status_code,200)
        self.assertEqual(self.client.patch(f'/api/applications/{response.data["id"]}/',{'status':'Made up'}).status_code,400)
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get('/api/applications/').data['count'],0)
    def test_signup_requires_email_confirmation(self):
        response=self.client.post('/api/auth/register/',{'email':'new@example.test','password':'My-test-secret-671!'} )
        self.assertEqual(response.status_code,201)
        user=get_user_model().objects.get(email='new@example.test');self.assertFalse(user.is_active)
        self.assertNotIn('token',response.data)
        self.assertEqual(len(mail.outbox),1)
        self.assertEqual(self.client.post('/api/auth/login/',{'email':user.email,'password':'My-test-secret-671!'}).status_code,400)
        token=signing.dumps({'user':user.pk},salt='verify-email')
        self.assertEqual(self.client.post('/api/auth/verify-email/',{'token':token}).status_code,200)
        self.assertEqual(self.client.post('/api/auth/login/',{'email':user.email,'password':'My-test-secret-671!'}).status_code,200)
    def test_weak_password_is_validation_error(self):
        self.assertEqual(self.client.post('/api/auth/register/',{'email':'weak@example.test','password':'123'}).status_code,400)
    def test_reset_password_requires_valid_token(self):
        uid=urlsafe_base64_encode(force_bytes(self.user.pk));token=default_token_generator.make_token(self.user)
        self.assertEqual(self.client.post('/api/auth/password-reset-confirm/',{'uid':uid,'token':'bad','password':'Another-secret-297!'}).status_code,400)
        self.assertEqual(self.client.post('/api/auth/password-reset-confirm/',{'uid':uid,'token':token,'password':'Another-secret-297!'}).status_code,200)
        self.user.refresh_from_db();self.assertTrue(self.user.check_password('Another-secret-297!'))
    def test_no_profile_table_or_personalized_matching(self):
        from django.apps import apps
        self.assertFalse(any(model.__name__=='Profile' for model in apps.get_models()))
        self.client.force_authenticate(self.user)
        self.assertFalse(self.client.get('/api/student/dashboard/').data['recommendations_enabled'])
    def test_non_sample_publication_requires_official_url(self):
        self.user.is_superuser=True;self.user.save();self.client.force_authenticate(self.user)
        self.assertEqual(self.client.patch(f'/api/scholarships/{self.item.id}/',{'is_sample':False}).status_code,400)

    def test_malformed_credentials_are_validation_errors(self):
        self.assertEqual(self.client.post('/api/auth/login/', {'email':'student@example.test','password':[]},format='json').status_code,400)
        self.assertEqual(self.client.post('/api/auth/password-reset-confirm/', {'uid':[],'token':[],'password':[]},format='json').status_code,400)
